
import express from "express";

import {
  registerPatient,
  loginPatient,
  getPatientProfile,
  updatePatientProfile,
  changePatientPassword,
  updatePatientPreferences
} from "../controllers/patientController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerPatient);
router.post("/login", loginPatient);
router.put("/profile", authMiddleware, updatePatientProfile);
router.put("/change-password", authMiddleware, changePatientPassword);
router.put("/preferences", authMiddleware, updatePatientPreferences);
// Protected patient profile route
router.get("/profile", authMiddleware, getPatientProfile);

export default router;
