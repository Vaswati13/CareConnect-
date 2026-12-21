
import express from "express";

import {
  testGemini,
  getDepartmentSymptoms,
  generateSymptomQuestions,
  translateSymptomsToEnglish,
  suggestSymptoms,
  submitSymptomAssessment,
  getMySymptomAssessments
} from "../controllers/aiController.js";

import authMiddleware from "../middleware/authMiddleware.js";

// Initialize Express Router FIRST
const router = express.Router();

// Test Gemini API
router.get("/test", testGemini);

// Department-specific structured symptom suggestions
router.get(
  "/department-symptoms",
  authMiddleware,
  getDepartmentSymptoms
);

// Generate symptom follow-up questions
router.post(
  "/generate-questions",
  authMiddleware,
  generateSymptomQuestions
);

// Translate Hindi/Odia symptoms into English
router.post(
  "/translate-symptoms",
  authMiddleware,
  translateSymptomsToEnglish
);

// AI-assisted symptom suggestions & follow-up questions
router.post(
  "/suggest-symptoms",
  authMiddleware,
  suggestSymptoms
);

// Submit symptom assessment for doctor review
router.post(
  "/symptom-assessments",
  authMiddleware,
  submitSymptomAssessment
);

// Get logged-in patient's submitted symptom assessments
router.get(
  "/symptom-assessments",
  authMiddleware,
  getMySymptomAssessments
);

export default router;
