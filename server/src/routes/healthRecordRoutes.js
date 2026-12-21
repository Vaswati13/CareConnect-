import express from "express";

import {
  getHealthRecord,
  updateHealthRecord
} from "../controllers/healthRecordController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getHealthRecord);

router.put("/", authMiddleware, updateHealthRecord);

export default router;