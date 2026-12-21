import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    patientId: {
      type: String,
      unique: true,
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    address: {
      type: String,
      trim: true,
      default: "",
    },

    age: {
      type: Number,
      min: 0,
      max: 130,
      default: null,
    },

    gender: {
      type: String,
      enum: ["Female", "Male", "Other", "Prefer not to say", ""],
      default: "",
    },

    passwordHash: {
      type: String,
      required: true,
    },

    preferences: {
      appointmentNotifications: { type: Boolean, default: true },
      emailNotifications: { type: Boolean, default: false },
      smsReminders: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

const Patient = mongoose.model("Patient", patientSchema);

export default Patient;