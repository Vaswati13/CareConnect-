import express from "express";

import {
  uploadReport,
  getMyReports,
  downloadReport,
  deleteReport
} from "../controllers/medicalReportController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import uploadMedicalReport from "../middleware/uploadMedicalReport.js";

const router = express.Router();

// Upload a medical report
router.post(
  "/upload",
  authMiddleware,
  uploadMedicalReport.single("report"),
  uploadReport
);

// Get logged-in patient's reports
router.get("/my-reports", authMiddleware, getMyReports);

// Download or inline preview a report
router.get("/:id/download", authMiddleware, downloadReport);

// Delete a report
router.delete("/:id", authMiddleware, deleteReport);

export default router;
