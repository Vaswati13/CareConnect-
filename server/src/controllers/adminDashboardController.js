
import Patient from "../models/Patient.js";
import Doctor from "../models/Doctor.js";
import Hospital from "../models/Hospital.js";
import Appointment from "../models/Appointment.js";

export const getAdminDashboardStats = async (req, res) => {
  try {
    const [
      totalPatients,
      totalDoctors,
      totalHospitals,
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
      activeHospitals,
      recentAppointments
    ] = await Promise.all([
      Patient.countDocuments(),
      Doctor.countDocuments(),
      Hospital.countDocuments(),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: "Pending" }),
      Appointment.countDocuments({ status: "Confirmed" }),
      Appointment.countDocuments({ status: "Completed" }),
      Appointment.countDocuments({ status: "Cancelled" }),
      Hospital.countDocuments({ isActive: true }),
      Appointment.find()
        .populate("patient", "patientId name")
        .populate("doctor", "doctorId name specialization")
        .sort({ createdAt: -1 })
        .limit(5)
        .select("appointmentId hospital department appointmentDate timeSlot status createdAt")
        .lean()
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalPatients,
        totalDoctors,
        totalHospitals,
        totalAppointments,
        pendingAppointments,
        confirmedAppointments,
        completedAppointments,
        cancelledAppointments,
        activeHospitals
      },
      recentAppointments
    });
  } catch (error) {
    console.error("Admin Dashboard Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load admin dashboard statistics."
    });
  }
};
