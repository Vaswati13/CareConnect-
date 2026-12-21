import express from "express";

import {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  rescheduleAppointment
} from "../controllers/appointmentController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Book a new appointment
router.post("/book", authMiddleware, bookAppointment);

// Get logged-in patient's appointments
router.get("/my-appointments", authMiddleware, getMyAppointments);

// Cancel an appointment
router.put("/:id/cancel", authMiddleware, cancelAppointment);

// Reschedule an appointment
router.put("/:id/reschedule", authMiddleware, rescheduleAppointment);

export default router;
