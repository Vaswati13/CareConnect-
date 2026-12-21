import mongoose from "mongoose";

const followUpQuestionSchema = new mongoose.Schema(
  {
    questionId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
      index: true
    },

    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true
    },

    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      default: null
    },

    question: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    category: {
      type: String,
      enum: ["General", "Symptoms", "Medication", "Recovery", "Diagnostics"],
      default: "General"
    },

    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000
    },

    answer: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000
    },

    status: {
      type: String,
      enum: ["Pending", "Answered", "Reviewed", "Closed"],
      default: "Pending"
    }
  },
  {
    timestamps: true
  }
);

followUpQuestionSchema.index({ doctor: 1, patient: 1, createdAt: -1 });

const FollowUpQuestion = mongoose.model(
  "FollowUpQuestion",
  followUpQuestionSchema
);

export default FollowUpQuestion;
