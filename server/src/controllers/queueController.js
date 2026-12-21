
import Appointment from "../models/Appointment.js";
import Counter from "../models/Counter.js";
import Notification from "../models/Notification.js";
// Patient check-in and queue token generation
export const checkInAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    if (!appointmentId) {
      return res.status(400).json({
        success: false,
        message: "Appointment ID is required."
      });
    }

    const appointment = await Appointment.findOne({
      appointmentId,
      patient: req.patientId
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    if (appointment.status === "Cancelled" ||
        appointment.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "This appointment cannot be checked in."
      });
    }

    if (appointment.queueToken) {
      return res.status(200).json({
        success: true,
        message: "You are already checked in.",
        queueToken: appointment.queueToken
      });
    }

    const appointmentDate = appointment.appointmentDate
      .toISOString()
      .slice(0, 10);

    const today = new Date().toISOString().slice(0, 10);

    if (appointmentDate !== today) {
      return res.status(400).json({
        success: false,
        message: "Check-in is available only on the appointment date."
      });
    }

    const counterId =
      `queue-${appointment.doctor}-${appointmentDate}`;

    const counter = await Counter.findOneAndUpdate(
      { _id: counterId },
      { $inc: { sequence: 1 } },
      { new: true, upsert: true }
    );

    const dateCode = appointmentDate.replace(/-/g, "");

    appointment.queueToken =
      `CC-Q-${dateCode}-${String(counter.sequence).padStart(3, "0")}`;

    appointment.queueStatus = "Waiting";
    appointment.checkedInAt = new Date();

    await appointment.save();
    // Create queue notifications for patient and doctor
    try {
      await Notification.create({
        patient: req.patientId,
        recipientRole: "patient",
        title: "Queue Check-in Successful",
        message: `Your queue token is ${appointment.queueToken}. Your current queue status is Waiting.`,
        type: "Queue",
        relatedAppointment: appointment._id,
        isRead: false
      });

      if (appointment.doctor) {
        await Notification.create({
          doctor: appointment.doctor,
          recipientRole: "doctor",
          title: "Patient Checked In",
          message: `A patient checked into your queue for appointment ${appointment.appointmentId}. Queue token: ${appointment.queueToken}.`,
          type: "Queue",
          relatedPatient: req.patientId,
          relatedAppointment: appointment._id,
          link: "/doctor/queue",
          isRead: false
        });
      }
    } catch (notificationError) {
      console.error("Queue Notification Error:", notificationError.message);
    }
    res.status(200).json({
      success: true,
      message: "Check-in successful.",
      queueToken: appointment.queueToken,
      queueStatus: appointment.queueStatus
    });

  } catch (error) {
    console.error("Queue Check-in Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to check in."
    });
  }
};

// Get logged-in patient's queue status
export const getQueueStatus = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      patient: req.patientId,
      queueToken: { $ne: null }
    })
      .populate("doctor", "name hospital department")
      .sort({ checkedInAt: -1 });

    const queueDetails = await Promise.all(
      appointments.map(async (appointment) => {
        const aheadFilter = {
          appointmentDate: appointment.appointmentDate,
          queueStatus: { $in: ["Waiting", "In Progress"] },
          checkedInAt: { $lt: appointment.checkedInAt }
        };
        if (appointment.doctor?._id) {
          aheadFilter.doctor = appointment.doctor._id;
        } else {
          aheadFilter.hospital = appointment.hospital;
          aheadFilter.department = appointment.department;
        }

        const patientsAhead = await Appointment.countDocuments(aheadFilter);

        return {
          appointmentId: appointment.appointmentId,
          queueToken: appointment.queueToken,
          queueStatus: appointment.queueStatus,
          doctor: appointment.doctor?.name || "Assigned at Hospital",
          hospital: appointment.doctor?.hospital || appointment.hospital,
          department: appointment.doctor?.department || appointment.department,
          patientsAhead,
          checkedInAt: appointment.checkedInAt
        };
      })
    );

    res.status(200).json({
      success: true,
      count: queueDetails.length,
      queues: queueDetails
    });

  } catch (error) {
    console.error("Get Queue Status Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch queue status."
    });
  }
};
