import Appointment from "../models/Appointment.js";
import Patient from "../models/Patient.js";
import Doctor from "../models/Doctor.js";
import Hospital from "../models/Hospital.js";
import Counter from "../models/Counter.js";
import Notification from "../models/Notification.js";
import mongoose from "mongoose";

const OBJECT_ID_HEX_REGEX = /^[a-fA-F0-9]{24}$/;

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getLocalIsoDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseAppointmentDateUtc(dateValue) {
  if (!dateValue) return null;
  if (typeof dateValue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateValue.trim())) {
    const parsed = new Date(`${dateValue.trim()}T00:00:00.000Z`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate(), 0, 0, 0, 0));
}

function isFutureDate(dateValue) {
  const parsed = parseAppointmentDateUtc(dateValue);
  if (!parsed) return false;
  const todayIso = getLocalIsoDate();
  const todayUtc = new Date(`${todayIso}T00:00:00.000Z`);
  return parsed > todayUtc;
}

// Book Appointment
export const bookAppointment = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      doctorId,
      doctor: doctorBodyParam,
      hospital,
      department,
      appointmentDate,
      timeSlot,
      appointmentType,
      gender,
      age,
      bloodGroup,
      emergencyContactName,
      emergencyContactPhone,
      address,
      symptoms,
      reportUrl,
      attachedReportName,
      reason,
      previousMedicalHistory,
      additionalNotes,
      clientRequestId
    } = req.body;

    const incomingDoctorRef = doctorId || doctorBodyParam;

    const patient = await Patient.findById(req.patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found."
      });
    }

    const cleanSymptoms = Array.isArray(symptoms)
      ? symptoms
          .filter((s) => typeof s === "string" && s.trim())
          .map((s) => s.trim())
      : [];
    const cleanReason = typeof reason === "string" ? reason.trim() : "";

    // Validate patient basic details
    const effectiveName = (name !== undefined ? String(name) : patient.name || "").trim();
    const effectiveAddress = (address !== undefined ? String(address) : patient.address || "").trim();
    const effectiveEmail = (email !== undefined ? String(email) : patient.email || "").trim().toLowerCase();
    const effectivePhone = (phone !== undefined ? String(phone) : patient.phone || "").trim();
    const effectiveGender = gender !== undefined ? gender : patient.gender || "";
    const rawAge = age !== undefined && age !== "" && age !== null ? age : patient.age;
    const parsedAge = rawAge !== undefined && rawAge !== "" && rawAge !== null ? Number(rawAge) : NaN;

    if (effectiveName.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Full Name must contain at least 2 characters."
      });
    }

    if (!effectiveAddress) {
      return res.status(400).json({
        success: false,
        message: "Complete Address is required."
      });
    }

    if (!Number.isFinite(parsedAge) || parsedAge < 0 || parsedAge > 130) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Age between 0 and 130."
      });
    }

    if (!["Female", "Male", "Other", "Prefer not to say"].includes(effectiveGender)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid Gender."
      });
    }

    if (!/^\+?[0-9]{10,15}$/.test(effectivePhone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Phone Number (10-15 digits)."
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(effectiveEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Email Address."
      });
    }

    if (
      !incomingDoctorRef ||
      !hospital ||
      !department ||
      !appointmentDate ||
      !timeSlot ||
      !appointmentType ||
      (!cleanReason && cleanSymptoms.length === 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required appointment, doctor, and symptom fields."
      });
    }

    // Prevent duplicate request submission via clientRequestId
    const cleanRequestId =
      typeof clientRequestId === "string" && clientRequestId.trim()
        ? clientRequestId.trim()
        : null;

    if (cleanRequestId) {
      const existingByRequest = await Appointment.findOne({
        patient: patient._id,
        clientRequestId: cleanRequestId
      })
        .populate("doctor", "doctorId name specialization hospital department")
        .populate("patient", "patientId name email phone address age gender");

      if (existingByRequest) {
        return res.status(200).json({
          success: true,
          alreadySubmitted: true,
          message: "Appointment already confirmed.",
          appointment: existingByRequest,
          patient: {
            patientId: patient.patientId,
            name: patient.name,
            email: patient.email,
            phone: patient.phone,
            address: patient.address || "",
            age: patient.age ?? null,
            gender: patient.gender || "",
            preferences: patient.preferences
          }
        });
      }
    }

    // Check duplicate email or phone on another patient account
    const conflictingPatient = await Patient.findOne({
      _id: { $ne: patient._id },
      $or: [{ email: effectiveEmail }, { phone: effectivePhone }]
    });

    if (conflictingPatient) {
      return res.status(409).json({
        success: false,
        message:
          "The updated email or phone number is already registered to another patient account."
      });
    }

    // Verify hospital from MongoDB
    const hospitalDoc = await Hospital.findOne({
      name: new RegExp(`^${escapeRegex(String(hospital).trim())}$`, "i"),
      isActive: true
    });

    if (!hospitalDoc) {
      return res.status(404).json({
        success: false,
        message: "Selected hospital was not found or is currently inactive."
      });
    }

    const cleanDept = String(department).trim();
    const matchedDepartment =
      hospitalDoc.departments?.length > 0
        ? hospitalDoc.departments.find(
            (d) => String(d).trim().toLowerCase() === cleanDept.toLowerCase()
          )
        : cleanDept;

    if (!matchedDepartment) {
      return res.status(400).json({
        success: false,
        message: "Selected department is not available at the chosen hospital."
      });
    }

    const cleanTimeSlot = String(timeSlot).trim();
    const rawDoctorId =
      typeof incomingDoctorRef === "object" && incomingDoctorRef !== null
        ? String(incomingDoctorRef._id || incomingDoctorRef.doctorId || "").trim()
        : String(incomingDoctorRef || "").trim();

    let doctor = null;
    if (OBJECT_ID_HEX_REGEX.test(rawDoctorId) && mongoose.Types.ObjectId.isValid(rawDoctorId)) {
      doctor = await Doctor.findById(rawDoctorId);
    }
    if (!doctor && rawDoctorId) {
      doctor = await Doctor.findOne({
        doctorId: new RegExp(`^${escapeRegex(rawDoctorId)}$`, "i")
      });
    }

    if (!doctor || doctor.isActive === false) {
      return res.status(404).json({
        success: false,
        message: "Selected doctor was not found or is currently inactive."
      });
    }

    if (
      doctor.hospital.trim().toLowerCase() !== hospitalDoc.name.trim().toLowerCase() ||
      doctor.department.trim().toLowerCase() !== matchedDepartment.trim().toLowerCase()
    ) {
      return res.status(400).json({
        success: false,
        message: "Selected doctor does not belong to the chosen hospital or department."
      });
    }

    if (
      Array.isArray(doctor.timeSlots) &&
      doctor.timeSlots.length > 0 &&
      !doctor.timeSlots.includes(cleanTimeSlot)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment time slot for the selected doctor."
      });
    }

    const selectedDate = parseAppointmentDateUtc(appointmentDate);
    if (!selectedDate || !isFutureDate(appointmentDate)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid future appointment date."
      });
    }

    if (!["In-person", "Online"].includes(appointmentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment type."
      });
    }

    if (
      hospitalDoc.consultationModes?.length > 0 &&
      !hospitalDoc.consultationModes.includes(appointmentType)
    ) {
      return res.status(400).json({
        success: false,
        message: `${appointmentType} consultations are not supported at ${hospitalDoc.name}.`
      });
    }

    // Prevent duplicate active bookings for the same doctor, day, and time slot
    const dayStart = new Date(Date.UTC(
      selectedDate.getUTCFullYear(),
      selectedDate.getUTCMonth(),
      selectedDate.getUTCDate(),
      0, 0, 0, 0
    ));
    const dayEnd = new Date(Date.UTC(
      selectedDate.getUTCFullYear(),
      selectedDate.getUTCMonth(),
      selectedDate.getUTCDate(),
      23, 59, 59, 999
    ));

    const duplicate = await Appointment.findOne({
      patient: patient._id,
      doctor: doctor._id,
      appointmentDate: { $gte: dayStart, $lte: dayEnd },
      timeSlot: cleanTimeSlot,
      status: { $in: ["Pending", "Confirmed"] }
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message:
          "You already have an active appointment with this doctor for the selected date and time slot."
      });
    }

    // Update existing patient profile in MongoDB (no duplicate patient created, permanent patientId preserved)
    patient.name = effectiveName;
    patient.email = effectiveEmail;
    patient.phone = effectivePhone;
    patient.address = effectiveAddress;
    patient.age = Math.round(parsedAge);
    patient.gender = effectiveGender;
    await patient.save();

    // Generate unique Appointment ID & Booking Token on the backend
    const year = new Date().getFullYear();
    const [aptCounter, tokenCounter] = await Promise.all([
      Counter.findOneAndUpdate(
        { _id: "appointment" },
        { $inc: { sequence: 1 } },
        { returnDocument: "after", upsert: true }
      ),
      Counter.findOneAndUpdate(
        { _id: `booking-token-${year}` },
        { $inc: { sequence: 1 } },
        { returnDocument: "after", upsert: true }
      )
    ]);

    const appointmentId = `CC-APT-${year}-${String(
      aptCounter.sequence
    ).padStart(6, "0")}`;

    const bookingToken = `CC-TKN-${year}-${String(
      tokenCounter.sequence
    ).padStart(6, "0")}`;

    const finalReason =
      cleanReason || `Symptoms: ${cleanSymptoms.join(", ")}`;

    const appointment = await Appointment.create({
      appointmentId,
      bookingToken,
      clientRequestId: cleanRequestId,
      patient: patient._id,
      doctor: doctor._id,
      hospitalRef: hospitalDoc._id,
      hospital: hospitalDoc.name,
      department: matchedDepartment,
      appointmentDate: selectedDate,
      timeSlot: cleanTimeSlot,
      appointmentType,
      gender: effectiveGender,
      age: Math.round(parsedAge),
      bloodGroup: typeof bloodGroup === "string" ? bloodGroup.trim() : "",
      emergencyContactName:
        typeof emergencyContactName === "string"
          ? emergencyContactName.trim()
          : "",
      emergencyContactPhone:
        typeof emergencyContactPhone === "string"
          ? emergencyContactPhone.trim()
          : "",
      address: effectiveAddress,
      symptoms: cleanSymptoms,
      reportUrl: typeof reportUrl === "string" ? reportUrl.trim() : "",
      attachedReportName:
        typeof attachedReportName === "string" ? attachedReportName.trim() : "",
      reason: finalReason,
      previousMedicalHistory:
        typeof previousMedicalHistory === "string"
          ? previousMedicalHistory.trim()
          : "",
      additionalNotes:
        typeof additionalNotes === "string" ? additionalNotes.trim() : ""
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate("doctor", "doctorId name specialization hospital department")
      .populate("patient", "patientId name email phone address age gender");

    try {
      const formattedDate = selectedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      });

      await Notification.create({
        patient: patient._id,
        recipientRole: "patient",
        title: "Appointment Booked",
        message: `Your appointment ${appointmentId} (Token: ${bookingToken})${
          doctor ? ` with ${doctor.name}` : ""
        } at ${hospitalDoc.name} (${matchedDepartment}) has been booked successfully. Current status: ${appointment.status}.`,
        type: "Appointment",
        relatedAppointment: appointment._id,
        isRead: false
      });

      if (doctor?._id) {
        await Notification.create({
          doctor: doctor._id,
          recipientRole: "doctor",
          title: "New Appointment Booked",
          message: `${patient.name} (${patient.patientId}) scheduled an ${appointmentType} visit (${appointmentId}) for ${formattedDate} at ${cleanTimeSlot}.`,
          type: "Appointment",
          relatedPatient: patient._id,
          relatedAppointment: appointment._id,
          link: `/doctor/patient-details/${patient._id}`,
          isRead: false
        });
      }
    } catch (notificationError) {
      console.error("Notification Creation Error:", notificationError.message);
    }

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
      appointment: populatedAppointment,
      patient: {
        patientId: patient.patientId,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        address: patient.address || "",
        age: patient.age ?? null,
        gender: patient.gender || "",
        preferences: patient.preferences
      }
    });
  } catch (error) {
    console.error("Appointment Booking Error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate booking or conflicting patient contact details."
      });
    }

    res.status(500).json({
      success: false,
      message: "Unable to book appointment."
    });
  }
};

// Get logged-in patient's appointments
export const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      patient: req.patientId
    })
      .populate("doctor", "name specialization hospital department timeSlots availableDays isAvailable")
      .sort({ appointmentDate: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    console.error("Get Appointments Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch appointments."
    });
  }
};

// Cancel an upcoming appointment
export const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.patientId
    }).populate("doctor", "name");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    if (["Cancelled", "Completed"].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment that is already ${appointment.status.toLowerCase()}.`
      });
    }

    appointment.status = "Cancelled";
    await appointment.save();

    try {
      await Notification.create({
        patient: req.patientId,
        recipientRole: "patient",
        title: "Appointment Cancelled",
        message: `Your appointment ${appointment.appointmentId} with ${
          appointment.doctor?.name || "your doctor"
        } at ${appointment.hospital} has been cancelled.`,
        type: "Cancellation",
        relatedAppointment: appointment._id,
        isRead: false
      });

      if (appointment.doctor?._id) {
        await Notification.create({
          doctor: appointment.doctor._id,
          recipientRole: "doctor",
          title: "Appointment Cancelled",
          message: `Appointment ${appointment.appointmentId} scheduled for ${new Date(
            appointment.appointmentDate
          ).toLocaleDateString("en-IN")} (${appointment.timeSlot}) was cancelled by the patient.`,
          type: "Cancellation",
          relatedPatient: req.patientId,
          relatedAppointment: appointment._id,
          link: "/doctor/appointments",
          isRead: false
        });
      }
    } catch (notificationError) {
      console.error("Cancellation Notification Error:", notificationError.message);
    }

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully.",
      appointment
    });
  } catch (error) {
    console.error("Cancel Appointment Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to cancel appointment."
    });
  }
};

// Reschedule an upcoming appointment
export const rescheduleAppointment = async (req, res) => {
  try {
    const { appointmentDate, timeSlot } = req.body;

    if (!appointmentDate || !timeSlot) {
      return res.status(400).json({
        success: false,
        message: "New appointment date and time slot are required."
      });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.patientId
    }).populate("doctor", "name timeSlots isAvailable");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    if (["Cancelled", "Completed"].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot reschedule a ${appointment.status.toLowerCase()} appointment.`
      });
    }

    const newDate = parseAppointmentDateUtc(appointmentDate);
    if (!newDate || !isFutureDate(appointmentDate)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid future appointment date."
      });
    }

    if (
      appointment.doctor &&
      Array.isArray(appointment.doctor.timeSlots) &&
      appointment.doctor.timeSlots.length > 0 &&
      !appointment.doctor.timeSlots.includes(timeSlot)
    ) {
      return res.status(400).json({
        success: false,
        message: "Selected time slot is not available for this doctor."
      });
    }

    appointment.appointmentDate = newDate;
    appointment.timeSlot = timeSlot;
    appointment.status = "Pending";
    await appointment.save();

    try {
      await Notification.create({
        patient: req.patientId,
        recipientRole: "patient",
        title: "Appointment Rescheduled",
        message: `Your appointment ${appointment.appointmentId} has been rescheduled to ${newDate.toLocaleDateString(
          "en-IN"
        )} at ${timeSlot}.`,
        type: "Appointment",
        relatedAppointment: appointment._id,
        isRead: false
      });

      if (appointment.doctor?._id) {
        await Notification.create({
          doctor: appointment.doctor._id,
          recipientRole: "doctor",
          title: "Appointment Rescheduled",
          message: `Appointment ${appointment.appointmentId} was rescheduled to ${newDate.toLocaleDateString(
            "en-IN"
          )} at ${timeSlot}.`,
          type: "Appointment",
          relatedPatient: req.patientId,
          relatedAppointment: appointment._id,
          link: `/doctor/patient-details/${req.patientId}`,
          isRead: false
        });
      }
    } catch (notificationError) {
      console.error("Reschedule Notification Error:", notificationError.message);
    }

    return res.status(200).json({
      success: true,
      message: "Appointment rescheduled successfully.",
      appointment
    });
  } catch (error) {
    console.error("Reschedule Appointment Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to reschedule appointment."
    });
  }
};

// ADMIN: Get all appointments with search, filters and pagination
export const getAllAppointments = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit) || 10, 1),
      100
    );

    const search = (req.query.search || "").trim();
    const status = (req.query.status || "").trim();
    const hospital = (req.query.hospital || "").trim();
    const department = (req.query.department || "").trim();
    const date = (req.query.date || "").trim();

    const filter = {};

    if (status) {
      const validStatuses = [
        "Pending",
        "Confirmed",
        "Cancelled",
        "Completed"
      ];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid appointment status."
        });
      }

      filter.status = status;
    }

    if (hospital) filter.hospital = hospital;
    if (department) filter.department = department;

    if (date) {
      const selectedDate = new Date(date);

      if (Number.isNaN(selectedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid appointment date."
        });
      }

      const start = new Date(selectedDate);
      start.setHours(0, 0, 0, 0);

      const end = new Date(selectedDate);
      end.setHours(23, 59, 59, 999);

      filter.appointmentDate = { $gte: start, $lte: end };
    }

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(safeSearch, "i");

      const [matchingPatients, matchingDoctors] = await Promise.all([
        Patient.find({
          $or: [
            { patientId: regex },
            { name: regex },
            { email: regex },
            { phone: regex }
          ]
        }).select("_id"),

        Doctor.find({
          $or: [
            { doctorId: regex },
            { name: regex },
            { hospital: regex },
            { department: regex },
            { specialization: regex }
          ]
        }).select("_id")
      ]);

      const patientIds = matchingPatients.map((item) => item._id);
      const doctorIds = matchingDoctors.map((item) => item._id);

      const searchConditions = [
        { appointmentId: regex },
        { hospital: regex },
        { department: regex },
        { timeSlot: regex }
      ];

      if (patientIds.length) {
        searchConditions.push({ patient: { $in: patientIds } });
      }

      if (doctorIds.length) {
        searchConditions.push({ doctor: { $in: doctorIds } });
      }

      filter.$or = searchConditions;
    }

    const totalAppointments = await Appointment.countDocuments(filter);

    const appointments = await Appointment.find(filter)
      .populate("patient", "patientId name email phone")
      .populate(
        "doctor",
        "doctorId name specialization hospital department"
      )
      .sort({ appointmentDate: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      success: true,
      appointments,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalAppointments / limit),
        totalAppointments,
        limit
      }
    });
  } catch (error) {
    console.error("Admin Get Appointments Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch appointments."
    });
  }
};


// ADMIN: Get appointment details
export const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      appointmentId: req.params.appointmentId
    })
      .populate(
        "patient",
        "patientId name email phone"
      )
      .populate(
        "doctor",
        "doctorId name email specialization hospital department"
      );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    return res.status(200).json({
      success: true,
      appointment
    });
  } catch (error) {
    console.error("Admin Appointment Details Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch appointment details."
    });
  }
};


// ADMIN: Update appointment status
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = [
      "Pending",
      "Confirmed",
      "Cancelled",
      "Completed"
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status."
      });
    }

    const appointment = await Appointment.findOne({
      appointmentId: req.params.appointmentId
    }).populate("patient", "name");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    const previousStatus = appointment.status;

    if (previousStatus === status) {
      return res.status(200).json({
        success: true,
        message: `Appointment is already ${status}.`,
        appointment
      });
    }

    if (
      ["Cancelled", "Completed"].includes(previousStatus) &&
      status !== "Pending"
    ) {
      return res.status(400).json({
        success: false,
        message: `Cannot change an appointment that is already ${previousStatus.toLowerCase()} to ${status}.`
      });
    }

    appointment.status = status;
    await appointment.save();

    // Notify the patient and assigned doctor about the status change
    try {
      if (appointment.patient?._id) {
        await Notification.create({
          patient: appointment.patient._id,
          recipientRole: "patient",
          title: "Appointment Status Updated",
          message: `Your appointment ${appointment.appointmentId} status has changed from ${previousStatus} to ${status}.`,
          type: "Appointment",
          relatedAppointment: appointment._id,
          isRead: false
        });
      }

      if (appointment.doctor) {
        await Notification.create({
          doctor: appointment.doctor,
          recipientRole: "doctor",
          title: "Appointment Status Updated",
          message: `Appointment ${appointment.appointmentId} (${
            appointment.patient?.name || "Patient"
          }) changed from ${previousStatus} to ${status}.`,
          type: status === "Cancelled" ? "Cancellation" : "Appointment",
          relatedPatient: appointment.patient?._id || null,
          relatedAppointment: appointment._id,
          link: appointment.patient?._id
            ? `/doctor/patient-details/${appointment.patient._id}`
            : "/doctor/appointments",
          isRead: false
        });
      }
    } catch (notificationError) {
      console.error(
        "Admin Appointment Notification Error:",
        notificationError.message
      );
    }

    return res.status(200).json({
      success: true,
      message: "Appointment status updated successfully.",
      appointment
    });
  } catch (error) {
    console.error("Admin Update Appointment Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update appointment status."
    });
  }
};

// ==========================================
// ADMIN: CHECK-IN PATIENT INTO QUEUE
// ==========================================
export const checkInAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;

    // Find appointment
    const appointment = await Appointment.findOne({
      appointmentId
    }).populate("patient", "name patientId");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    // Only in-person appointments can enter hospital queue
    if (appointment.appointmentType !== "In-person") {
      return res.status(400).json({
        success: false,
        message: "Only in-person appointments can be checked in."
      });
    }

    // Appointment must be scheduled for today
    const now = new Date();
    const todayIso = getLocalIsoDate(now);
    const startOfToday = new Date(`${todayIso}T00:00:00.000Z`);
    const endOfToday = new Date(`${todayIso}T23:59:59.999Z`);

    if (
      appointment.appointmentDate < startOfToday ||
      appointment.appointmentDate > endOfToday
    ) {
      return res.status(400).json({
        success: false,
        message: "Only today's appointments can be checked in."
      });
    }

    // Validate appointment status
    if (!["Pending", "Confirmed"].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot check in an appointment with status ${appointment.status}.`
      });
    }

    // Prevent duplicate check-in
    if (
      appointment.queueToken ||
      appointment.queueStatus !== "Not Checked In"
    ) {
      return res.status(409).json({
        success: false,
        message: "Patient is already checked in.",
        queueToken: appointment.queueToken
      });
    }

    // Generate unique daily queue token
    const year = now.getFullYear();
    const dateKey = now.toISOString().slice(0, 10);

    const counter = await Counter.findOneAndUpdate(
      { _id: `queue-${year}` },
      { $inc: { sequence: 1 } },
      {
        returnDocument: "after",
        upsert: true
      }
    );

    const queueToken = `CC-Q-${year}-${String(
      counter.sequence
    ).padStart(6, "0")}`;

    // Atomic update prevents duplicate concurrent check-ins
    const checkedInAppointment = await Appointment.findOneAndUpdate(
      {
        _id: appointment._id,
        queueToken: null,
        queueStatus: "Not Checked In",
        appointmentType: "In-person",
        appointmentDate: {
          $gte: startOfToday,
          $lte: endOfToday
        },
        status: { $in: ["Pending", "Confirmed"] }
      },
      {
        $set: {
          queueToken,
          queueStatus: "Waiting",
          checkedInAt: now,
          status: "Confirmed"
        }
      },
      { new: true }
    )
      .populate("patient", "name patientId email phone")
      .populate("doctor", "doctorId name specialization");

    if (!checkedInAppointment) {
      return res.status(409).json({
        success: false,
        message: "Check-in could not be completed. Please refresh and try again."
      });
    }

    // Notify patient and assigned doctor
    try {
      await Notification.create({
        patient: checkedInAppointment.patient._id,
        recipientRole: "patient",
        title: "Hospital Check-in Successful",
        message: `You have been checked in successfully. Your queue token is ${queueToken}. Please wait for your doctor.`,
        type: "Appointment",
        relatedAppointment: checkedInAppointment._id,
        isRead: false
      });

      if (checkedInAppointment.doctor?._id) {
        await Notification.create({
          doctor: checkedInAppointment.doctor._id,
          recipientRole: "doctor",
          title: "Patient Checked In",
          message: `${checkedInAppointment.patient.name} (${checkedInAppointment.patient.patientId}) checked in for ${checkedInAppointment.appointmentId}. Queue token: ${queueToken}.`,
          type: "Queue",
          relatedPatient: checkedInAppointment.patient._id,
          relatedAppointment: checkedInAppointment._id,
          link: "/doctor/queue",
          isRead: false
        });
      }
    } catch (notificationError) {
      console.error(
        "Queue Check-in Notification Error:",
        notificationError.message
      );
    }

    return res.status(200).json({
      success: true,
      message: "Patient checked in successfully.",
      appointment: checkedInAppointment,
      queueToken
    });

  } catch (error) {
    console.error("Patient Check-in Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to check in patient."
    });
  }
};
