
import { GoogleGenAI } from "@google/genai";
import Counter from "../models/Counter.js";
import SymptomAssessment from "../models/SymptomAssessment.js";
import { DEPARTMENT_DIRECTORY } from "../data/hospitalSeedData.js";
import { getStructuredDepartmentSymptoms } from "../data/departmentSymptoms.js";

const ALLOWED_DEPARTMENTS = DEPARTMENT_DIRECTORY.map((item) => item.name);

// ==========================================
// 0. DEPARTMENT-SPECIFIC SYMPTOM SUGGESTIONS
// ==========================================

export const getDepartmentSymptoms = async (req, res) => {
  try {
    const department =
      typeof req.query.department === "string"
        ? req.query.department.trim()
        : "";

    if (!department) {
      return res.status(400).json({
        success: false,
        message: "Department is required to fetch symptom suggestions."
      });
    }

    const suggestions = getStructuredDepartmentSymptoms(department);

    return res.status(200).json({
      success: true,
      department,
      suggestions,
      source: "structured",
      aiConfigured: Boolean(process.env.GEMINI_API_KEY)
    });
  } catch (error) {
    console.error("Department Symptoms Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load department symptom suggestions."
    });
  }
};

// ==========================================
// 1. TEST GEMINI API CONNECTION
// ==========================================

export const testGemini = async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is missing."
      });
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: "Reply with exactly: CareConnect AI Connected"
    });

    res.status(200).json({
      success: true,
      message: response.text
    });

  } catch (error) {
    console.error("Gemini API Error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Unknown Gemini API error."
    });
  }
};


// ==========================================
// 2. GENERATE SYMPTOM FOLLOW-UP QUESTIONS
// ==========================================

export const generateSymptomQuestions = async (req, res) => {
  try {
    const { department, symptoms } = req.body;

    if (!department || !ALLOWED_DEPARTMENTS.includes(department)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid clinical department."
      });
    }

    if (
      !Array.isArray(symptoms) ||
      symptoms.length === 0 ||
      symptoms.length > 6 ||
      symptoms.some(
        (item) =>
          typeof item !== "string" ||
          item.trim().length === 0 ||
          item.length > 100
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select 1 to 6 valid symptoms."
      });
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const prompt = `
You are a healthcare patient-intake assistant.

Department: ${department}
Patient symptoms: ${symptoms.join(", ")}

Generate exactly 4 simple follow-up questions
to collect relevant information from the patient.

Rules:
- Questions must relate to the selected department and symptoms.
- Use simple English.
- Ask about duration, severity, location or related symptoms where relevant.
- Do not diagnose any disease.
- Do not recommend medicines or treatments.
- Do not make assumptions about the patient.
- Return only a valid JSON array of 4 question strings.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const questions = JSON.parse(response.text);

    if (
      !Array.isArray(questions) ||
      questions.length !== 4 ||
      questions.some(
        (question) => typeof question !== "string"
      )
    ) {
      throw new Error("Invalid AI question response.");
    }

    res.status(200).json({
      success: true,
      department,
      questions
    });

  } catch (error) {
    console.error("Symptom Question Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to generate symptom questions."
    });
  }
};


// ==========================================
// 3. TRANSLATE HINDI / ODIA SYMPTOMS TO ENGLISH
// ==========================================

export const translateSymptomsToEnglish = async (req, res) => {
  try {
    const { text, sourceLanguage } = req.body;

    if (
      !text ||
      typeof text !== "string" ||
      !["hi-IN", "or-IN"].includes(sourceLanguage)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid speech input."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        message: "Translation service is unavailable."
      });
    }

    const language =
      sourceLanguage === "hi-IN" ? "Hindi" : "Odia";

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
Translate this patient symptom description
from ${language} into simple English.

Preserve the original meaning.
Do not add symptoms.
Do not diagnose any disease.
Return only the English translation.

Text: ${text}
      `
    });

    const translatedText = response.text ? response.text.trim() : "";

    if (!translatedText) {
      return res.status(502).json({
        success: false,
        message: "Translation returned empty text. Please try again or type manually."
      });
    }

    return res.status(200).json({
      success: true,
      translatedText
    });

  } catch (error) {
    console.error("Translation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Translation failed."
    });
  }
};


// ==========================================
// 4. AI-ASSISTED SYMPTOM SUGGESTIONS
// ==========================================

export const suggestSymptoms = async (req, res) => {
  const { description, department, selectedSymptoms } = req.body;

  const cleanDepartment =
    typeof department === "string" ? department.trim() : "";
  const cleanDescription =
    typeof description === "string" ? description.trim() : "";
  const cleanSelected = Array.isArray(selectedSymptoms)
    ? selectedSymptoms
        .filter((item) => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim())
    : [];

  if (!cleanDepartment && !cleanDescription && cleanSelected.length === 0) {
    return res.status(400).json({
      success: false,
      message:
        "Please select a department, describe your symptoms, or select at least one symptom."
    });
  }

  if (cleanDescription.length > 1500) {
    return res.status(400).json({
      success: false,
      message: "Symptom description must be 1500 characters or fewer."
    });
  }

  const structuredFallback = getStructuredDepartmentSymptoms(cleanDepartment).filter(
    (s) => !cleanSelected.some((sel) => sel.toLowerCase() === s.toLowerCase())
  );

  if (!process.env.GEMINI_API_KEY) {
    return res.status(200).json({
      success: true,
      source: "structured",
      aiConfigured: false,
      relatedSymptoms: structuredFallback,
      followUpQuestions: [],
      suggestedDepartment: cleanDepartment || "General Medicine",
      message:
        "AI service is not configured. Showing structured department symptom suggestions."
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const prompt = `
You are a healthcare patient-intake assistant helping a patient organize complaints before seeing a doctor.

Selected department (if any): ${cleanDepartment || "Not specified"}
Patient symptom description: ${cleanDescription || "None provided"}
Already selected symptoms: ${cleanSelected.length ? cleanSelected.join(", ") : "None"}

Return ONLY valid JSON matching this exact structure:
{
  "relatedSymptoms": ["symptom 1", "symptom 2", "symptom 3", "symptom 4", "symptom 5"],
  "followUpQuestions": ["question 1", "question 2", "question 3", "question 4"],
  "suggestedDepartment": "General Medicine"
}

Strict rules:
- "relatedSymptoms" must contain 4 to 6 short, plain-English symptom phrases relevant to the selected department and patient description (do not duplicate already selected symptoms).
- "followUpQuestions" must contain exactly 4 simple, respectful intake questions (duration, severity, triggers, or related signs).
- "suggestedDepartment" must be one of the CareConnect clinical departments: ${ALLOWED_DEPARTMENTS.join(", ")}.
- NEVER provide a diagnosis or name a disease as a diagnosis.
- NEVER recommend or prescribe medicines, dosages, or treatments.
- Keep language simple and patient-friendly.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const rawText = (response.text || "")
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const parsed = JSON.parse(rawText);

    const relatedSymptoms = Array.isArray(parsed.relatedSymptoms)
      ? parsed.relatedSymptoms
          .filter((item) => typeof item === "string" && item.trim().length > 0)
          .map((item) => item.trim())
          .filter(
            (item) =>
              !cleanSelected.some(
                (sel) => sel.toLowerCase() === item.toLowerCase()
              )
          )
          .slice(0, 8)
      : [];

    const followUpQuestions = Array.isArray(parsed.followUpQuestions)
      ? parsed.followUpQuestions
          .filter((item) => typeof item === "string" && item.trim().length > 0)
          .map((item) => item.trim())
          .slice(0, 4)
      : [];

    const suggestedDepartment = ALLOWED_DEPARTMENTS.includes(
      parsed.suggestedDepartment
    )
      ? parsed.suggestedDepartment
      : cleanDepartment && ALLOWED_DEPARTMENTS.includes(cleanDepartment)
      ? cleanDepartment
      : "General Medicine";

    return res.status(200).json({
      success: true,
      source: "ai",
      aiConfigured: true,
      relatedSymptoms,
      followUpQuestions,
      suggestedDepartment
    });
  } catch (error) {
    console.error("Suggest Symptoms Error:", error.message);

    return res.status(200).json({
      success: true,
      source: "structured",
      aiConfigured: true,
      aiFailed: true,
      aiError:
        "AI symptom suggestion service could not respond right now. Showing structured department symptom suggestions instead.",
      relatedSymptoms: structuredFallback,
      followUpQuestions: [],
      suggestedDepartment: cleanDepartment || "General Medicine"
    });
  }
};


// ==========================================
// 5. SUBMIT SYMPTOM ASSESSMENT FOR REVIEW
// ==========================================

export const submitSymptomAssessment = async (req, res) => {
  try {
    const {
      department,
      description,
      voiceLanguage,
      selectedSymptoms,
      aiSuggestedSymptoms,
      followUpAnswers,
      summary
    } = req.body;

    const cleanDescription =
      typeof description === "string" ? description.trim() : "";
    const cleanSymptoms = Array.isArray(selectedSymptoms)
      ? selectedSymptoms
          .filter((item) => typeof item === "string" && item.trim().length > 0)
          .map((item) => item.trim())
      : [];

    if (!cleanDescription && cleanSymptoms.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please describe your symptoms or select symptoms before submitting."
      });
    }

    const counter = await Counter.findOneAndUpdate(
      { _id: "symptom-assessment" },
      { $inc: { sequence: 1 } },
      { new: true, upsert: true }
    );

    const assessmentId = `CC-SYM-${new Date().getFullYear()}-${String(
      counter.sequence
    ).padStart(6, "0")}`;

    const assessment = await SymptomAssessment.create({
      assessmentId,
      patient: req.patientId,
      department: department || "General Medicine",
      description: cleanDescription || cleanSymptoms.join(", "),
      voiceLanguage: voiceLanguage || "en-IN",
      selectedSymptoms: cleanSymptoms,
      aiSuggestedSymptoms: Array.isArray(aiSuggestedSymptoms)
        ? aiSuggestedSymptoms
        : [],
      followUpAnswers: Array.isArray(followUpAnswers)
        ? followUpAnswers.filter((item) => item && item.question)
        : [],
      summary: typeof summary === "string" ? summary.trim() : ""
    });

    return res.status(201).json({
      success: true,
      message: "Symptom assessment submitted for doctor review.",
      assessment
    });
  } catch (error) {
    console.error("Submit Symptom Assessment Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to submit symptom assessment."
    });
  }
};


// ==========================================
// 6. GET PATIENT'S SYMPTOM ASSESSMENTS
// ==========================================

export const getMySymptomAssessments = async (req, res) => {
  try {
    const assessments = await SymptomAssessment.find({
      patient: req.patientId
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: assessments.length,
      assessments
    });
  } catch (error) {
    console.error("Get Symptom Assessments Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load symptom assessments."
    });
  }
};
