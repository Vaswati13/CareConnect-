
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import Appointment from "../models/Appointment.js";
import MedicalReport from "../models/MedicalReport.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsRoot = path.resolve(
  __dirname,
  "../../uploads/medical-reports"
);

function resolveSafeReportPath(fileName) {
  const cleanName = path.basename(fileName || "");
  const resolved = path.resolve(uploadsRoot, cleanName);
  const relative = path.relative(uploadsRoot, resolved);

  if (
    !relative ||
    relative.startsWith("..") ||
    path.isAbsolute(relative)
  ) {
    return null;
  }

  return resolved;
}

// Get reports belonging to patients assigned to logged-in doctor
export const getDoctorReports = async (req, res) => {
  try {
    const assignedPatientIds = await Appointment.distinct("patient", {
      doctor: req.doctor._id
    });

    if (!assignedPatientIds.length) {
      return res.status(200).json({
        success: true,
        count: 0,
        reports: []
      });
    }

    const reports = await MedicalReport.find({
      patient: { $in: assignedPatientIds }
    })
      .populate("patient", "name patientId email")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: reports.length,
      reports
    });
  } catch (error) {
    console.error("Get Doctor Reports Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch patient reports."
    });
  }
};

// Securely preview or download an assigned patient's report
export const downloadDoctorReport = async (req, res) => {
  try {
    const assignedPatientIds = await Appointment.distinct("patient", {
      doctor: req.doctor._id
    });

    const report = await MedicalReport.findOne({
      _id: req.params.id,
      patient: { $in: assignedPatientIds }
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found or you are not authorized to access it."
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
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader(
        "Content-Disposition",
        `inline; filename*=UTF-8''${encodeURIComponent(report.originalName)}`
      );

      return fs.createReadStream(filePath).pipe(res);
    }

    return res.download(filePath, report.originalName);
  } catch (error) {
    console.error("Doctor Report Download Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to open or download report."
    });
  }
};
