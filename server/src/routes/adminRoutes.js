
import express from "express";

import {
  adminLogin,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword
} from "../controllers/adminController.js";

import {
  getAllPatients,
  getPatientById
} from "../controllers/patientController.js";

import {
  getAllDoctors,
  getDoctorById,
  addDoctor
} from "../controllers/doctorController.js";

import {
  getAllHospitals,
  getHospitalById,
  createHospital,
  updateHospital,
  updateHospitalStatus
} from "../controllers/hospitalController.js";

import {
  getAllAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  checkInAppointment
} from "../controllers/appointmentController.js";
import {
  getAdminDashboardStats
} from "../controllers/adminDashboardController.js";

import { adminAuthMiddleware } from "../middleware/adminAuthMiddleware.js";

const router = express.Router();

// Admin Authentication
router.post("/login", adminLogin);
router.get("/profile", adminAuthMiddleware, getAdminProfile);
router.put("/profile", adminAuthMiddleware, updateAdminProfile);
router.patch("/change-password", adminAuthMiddleware, changeAdminPassword);

// Patient Management
router.get("/patients", adminAuthMiddleware, getAllPatients);
router.get("/patients/:patientId", adminAuthMiddleware, getPatientById);

// Doctor Management
router.get("/doctors", adminAuthMiddleware, getAllDoctors);
router.get("/doctors/:doctorId", adminAuthMiddleware, getDoctorById);
router.post("/doctors", adminAuthMiddleware, addDoctor);

// Hospital Management
router.get("/hospitals", adminAuthMiddleware, getAllHospitals);
router.get("/hospitals/:hospitalId", adminAuthMiddleware, getHospitalById);
router.post("/hospitals", adminAuthMiddleware, createHospital);
router.put("/hospitals/:hospitalId", adminAuthMiddleware, updateHospital);
router.patch("/hospitals/:hospitalId/status", adminAuthMiddleware, updateHospitalStatus);

// Appointment Management
router.get("/appointments", adminAuthMiddleware, getAllAppointments);
router.get("/appointments/:appointmentId", adminAuthMiddleware, getAppointmentById);
router.patch("/appointments/:appointmentId/status", adminAuthMiddleware, updateAppointmentStatus);
router.get(
  "/dashboard/stats",
  adminAuthMiddleware,
  getAdminDashboardStats
);
router.patch(
  "/appointments/:appointmentId/check-in",
  adminAuthMiddleware,
  checkInAppointment
);
export default router;
