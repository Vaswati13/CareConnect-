
import express from "express";

import {
  addHealthEntry,
  getHealthHistory
} from "../controllers/healthTrackingController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/add", authMiddleware, addHealthEntry);

router.get("/history", authMiddleware, getHealthHistory);

export default router;
