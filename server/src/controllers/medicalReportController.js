import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import MedicalReport from "../models/MedicalReport.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.resolve(__dirname, "../../uploads/medical-reports");

function resolveSafeReportPath(fileName) {
  const cleanName = path.basename(
    String(fileName || "").replace(/[\\/]/g, path.sep)
  );
  const resolved = path.resolve(uploadsRoot, cleanName);
  const relativePath = path.relative(uploadsRoot, resolved);
  if (
    relativePath === ".." ||
    relativePath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativePath)
  ) {
    return null;
  }
  return resolved;
}

function getSafeOriginalName(originalName) {
  const fileName = path.basename(
    String(originalName || "").replace(/[\\/]/g, path.sep)
  );
  return fileName.replace(/[\r\n]/g, "").trim() || "medical-report";
}

function encodeFilename(filename) {
  return encodeURIComponent(filename).replace(
    /['()*]/g,
    (character) =>
      `%${character.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function getContentDisposition(disposition, filename) {
  const fallbackName = filename.replace(/[^\x20-\x7E"\\]/g, "_");
  return `${disposition}; filename="${fallbackName}"; filename*=UTF-8''${encodeFilename(filename)}`;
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

    const isInline = req.query.inline === "true";
    const originalName = getSafeOriginalName(report.originalName);
    const disposition = isInline ? "inline" : "attachment";

    return res.sendFile(
      filePath,
      {
        headers: {
          "Content-Type": report.mimeType || "application/octet-stream",
          "Content-Disposition": getContentDisposition(disposition, originalName)
        }
      },
      (error) => {
        if (!error) return;
        console.error("Download Report Error:", error.message);

        if (!res.headersSent) {
          const isMissing = error.code === "ENOENT" || error.statusCode === 404;
          res.status(isMissing ? 404 : 500).json({
            success: false,
            message: isMissing
              ? "Report file is missing on server storage."
              : "Unable to download medical report."
          });
        }
      }
    );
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
