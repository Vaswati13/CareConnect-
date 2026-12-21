import mongoose from "mongoose";

const symptomAssessmentSchema = new mongoose.Schema(
  {
    assessmentId: {
      type: String,
      required: true,
      unique: true
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true
    },
    department: {
      type: String,
      default: "General Medicine"
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    voiceLanguage: {
      type: String,
      default: "en-IN"
    },
    selectedSymptoms: {
      type: [String],
      default: []
    },
    aiSuggestedSymptoms: {
      type: [String],
      default: []
    },
    followUpAnswers: [
      {
        question: { type: String, required: true },
        answer: { type: String, default: "" }
      }
    ],
    summary: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: ["Submitted for Review", "Reviewed"],
      default: "Submitted for Review"
    }
  },
  { timestamps: true }
);

const SymptomAssessment = mongoose.model(
  "SymptomAssessment",
  symptomAssessmentSchema
);

export default SymptomAssessment;
