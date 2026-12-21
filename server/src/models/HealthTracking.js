
import mongoose from "mongoose";

const healthTrackingSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true
    },

    weight: {
      type: Number,
      min: 0
    },

    systolicBP: {
      type: Number,
      min: 0
    },

    diastolicBP: {
      type: Number,
      min: 0
    },

    heartRate: {
      type: Number,
      min: 0
    },

    bloodSugar: {
      type: Number,
      min: 0
    },

    temperature: {
      type: Number,
      min: 0
    },

    recordedAt: {
      type: Date,
      default: Date.now
    },

    notes: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

const HealthTracking = mongoose.model(
  "HealthTracking",
  healthTrackingSchema
);

export default HealthTracking;
