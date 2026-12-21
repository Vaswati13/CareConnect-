
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

export const adminAuthMiddleware = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please login.",
      });
    }

    const token = authHeader.split(" ")[1];

    // Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Check admin role
    if (decoded.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin only.",
      });
    }

    // Verify admin still exists and is active
    const admin = await Admin.findById(decoded.id).select("_id isActive");

    if (!admin || !admin.isActive) {
      return res.status(403).json({
        success: false,
        message: "Admin account not found or inactive.",
      });
    }

    // Attach admin information to request
    req.admin = {
      id: admin._id,
      role: "admin",
    };

    next();

  } catch (error) {
    console.error("Admin Authentication Error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }
};
