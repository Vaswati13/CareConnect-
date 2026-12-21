import express from "express";

import {
  getDoctors,
  doctorLogin,
  getDoctorProfile,
  updateDoctorProfile,
  getDoctorDashboard,
  getDoctorPatients,
  getDoctorAppointments,
  getDoctorPatientDetails,
  getDoctorMedicalReports,
  viewDoctorMedicalReport,
  downloadDoctorMedicalReport,
  getDoctorQueue,
  callQueuePatient,
  completeQueuePatient,
  updateDoctorSettings,
  createDoctorPrescription,
  getDoctorPatientPrescriptions,
  createDoctorFollowUpQuestion,
  createDoctorFollowUpQuestionsBulk,
  generateDoctorFollowUpQuestions,
  getDoctorPatientFollowUps,
  updateDoctorFollowUpStatus,
  getReferralOptions,
  createDoctorReferral,
  getDoctorPatientReferrals,
  getDoctorReferrals,
  updateDoctorReferralStatus,
  getDoctorNotifications,
  markDoctorNotificationRead,
  markAllDoctorNotificationsRead
} from "../controllers/doctorController.js";

import { doctorAuthMiddleware } from "../middleware/doctorAuthMiddleware.js";

const router = express.Router();

// Public routes
router.post("/login", doctorLogin);
router.get("/", getDoctors);

// Protected routes
router.get("/profile", doctorAuthMiddleware, getDoctorProfile);
router.get("/dashboard", doctorAuthMiddleware, getDoctorDashboard);
router.get("/patients", doctorAuthMiddleware, getDoctorPatients);

router.get(
  "/appointments",
  doctorAuthMiddleware,
  getDoctorAppointments
);

// Doctor Queue Management
router.get(
  "/queue",
  doctorAuthMiddleware,
  getDoctorQueue
);

router.patch(
  "/queue/:appointmentId/call",
  doctorAuthMiddleware,
  callQueuePatient
);

router.patch(
  "/queue/:appointmentId/complete",
  doctorAuthMiddleware,
  completeQueuePatient
);

// Patient details
router.get(
  "/patients/:patientId",
  doctorAuthMiddleware,
  getDoctorPatientDetails
);

// Medical reports
router.get(
  "/reports",
  doctorAuthMiddleware,
  getDoctorMedicalReports
);

router.get(
  "/reports/:reportId/view",
  doctorAuthMiddleware,
  viewDoctorMedicalReport
);

router.get(
  "/reports/:reportId/download",
  doctorAuthMiddleware,
  downloadDoctorMedicalReport
);
router.put(
  "/profile",
  doctorAuthMiddleware,
  updateDoctorProfile
);
router.put(
  "/settings",
  doctorAuthMiddleware,
  updateDoctorSettings
);
// Prescription Management
router.post(
  "/prescriptions",
  doctorAuthMiddleware,
  createDoctorPrescription
);

router.get(
  "/prescriptions/:patientId",
  doctorAuthMiddleware,
  getDoctorPatientPrescriptions
);

// Follow-up Questions Management
router.post(
  "/follow-ups",
  doctorAuthMiddleware,
  createDoctorFollowUpQuestion
);

router.post(
  "/follow-ups/generate",
  doctorAuthMiddleware,
  generateDoctorFollowUpQuestions
);

router.post(
  "/follow-ups/bulk",
  doctorAuthMiddleware,
  createDoctorFollowUpQuestionsBulk
);

router.get(
  "/follow-ups/:patientId",
  doctorAuthMiddleware,
  getDoctorPatientFollowUps
);

router.patch(
  "/follow-ups/:questionId/status",
  doctorAuthMiddleware,
  updateDoctorFollowUpStatus
);

// Referral Management
router.get(
  "/referral-options",
  doctorAuthMiddleware,
  getReferralOptions
);

router.get(
  "/referrals",
  doctorAuthMiddleware,
  getDoctorReferrals
);

router.get(
  "/referrals/:patientId",
  doctorAuthMiddleware,
  getDoctorPatientReferrals
);

router.post(
  "/referrals",
  doctorAuthMiddleware,
  createDoctorReferral
);

router.patch(
  "/referrals/:referralId/status",
  doctorAuthMiddleware,
  updateDoctorReferralStatus
);

// Doctor Notifications
router.get(
  "/notifications",
  doctorAuthMiddleware,
  getDoctorNotifications
);

router.put(
  "/notifications/read-all",
  doctorAuthMiddleware,
  markAllDoctorNotificationsRead
);

router.put(
  "/notifications/:id/read",
  doctorAuthMiddleware,
  markDoctorNotificationRead
);

export default router;