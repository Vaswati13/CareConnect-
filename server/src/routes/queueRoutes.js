
import express from "express";

import {
  checkInAppointment,
  getQueueStatus
} from "../controllers/queueController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/check-in", authMiddleware, checkInAppointment);

router.get("/my-queue", authMiddleware, getQueueStatus);

export default router;
