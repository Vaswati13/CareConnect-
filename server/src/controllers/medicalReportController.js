import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import MedicalReport from "../models/MedicalReport.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.resolve(__dirname, "../../uploads/medical-reports");

function resolveSafeReportPath(fileName) {
  const cleanName = path.basename(fileName || "");
  const resolved = path.resolve(uploadsRoot, cleanName);
  if (!resolved.startsWith(uploadsRoot)) {
    return null;
  }
  return resolved;
}

// Upload Medical Report
export const uploadReport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a medical report."
      });
    }

    const report = await MedicalReport.create({
      patient: req.patientId,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: `uploads/medical-reports/${req.file.filename}`,
      mimeType: req.file.mimetype,
      fileSize: req.file.size
    });

    res.status(201).json({
      success: true,
      message: "Medical report uploaded successfully.",
      report
    });
  } catch (error) {
    console.error("Upload Report Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to upload medical report."
    });
  }
};

// Get Logged-in Patient's Medical Reports
export const getMyReports = async (req, res) => {
  try {
    const reports = await MedicalReport.find({
      patient: req.patientId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      reports
    });
  } catch (error) {
    console.error("Get Reports Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch medical reports."
    });
  }
};

// Download or View Medical Report (Authorized to Owner)
export const downloadReport = async (req, res) => {
  try {
    const report = await MedicalReport.findOne({
      _id: req.params.id,
      patient: req.patientId
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Medical report not found."
      });
    }

    const filePath = resolveSafeReportPath(report.fileName);
    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "Report file is missing on server storage."
      });
    }

    if (req.query.inline === "true") {
      res.setHeader("Content-Type", report.mimeType);
      res.setHeader(
        "Content-Disposition",
        `inline; filename="${encodeURIComponent(report.originalName)}"`
      );
      return fs.createReadStream(filePath).pipe(res);
    }

    return res.download(filePath, report.originalName);
  } catch (error) {
    console.error("Download Report Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to download medical report."
    });
  }
};

// Delete Medical Report (Authorized to Owner)
export const deleteReport = async (req, res) => {
  try {
    const report = await MedicalReport.findOneAndDelete({
      _id: req.params.id,
      patient: req.patientId
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Medical report not found."
      });
    }

    const filePath = resolveSafeReportPath(report.fileName);
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    return res.status(200).json({
      success: true,
      message: "Medical report deleted successfully."
    });
  } catch (error) {
    console.error("Delete Report Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to delete medical report."
    });
  }
};
