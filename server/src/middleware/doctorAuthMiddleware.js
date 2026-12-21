
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Doctor from "../models/Doctor.js";

const OBJECT_ID_HEX_REGEX = /^[a-fA-F0-9]{24}$/;

export const doctorAuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Doctor authentication token is required."
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("Doctor Authentication Error: JWT_SECRET is not configured.");
      return res.status(500).json({
        success: false,
        message: "Server authentication configuration error."
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const tokenDoctorId = decoded?.id ? String(decoded.id).trim() : "";

    if (
      decoded?.role !== "doctor" ||
      !tokenDoctorId ||
      !OBJECT_ID_HEX_REGEX.test(tokenDoctorId) ||
      !mongoose.Types.ObjectId.isValid(tokenDoctorId)
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Doctor access only."
      });
    }

    const doctor = await Doctor.findById(tokenDoctorId).select("-passwordHash");

    if (!doctor || doctor.isActive === false) {
      return res.status(401).json({
        success: false,
        message: "Doctor account not found or inactive."
      });
    }

    req.doctor = doctor;

    next();

  } catch (error) {
    console.error("Doctor Authentication Error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired doctor authentication token."
    });
  }
};
