import mongoose from "mongoose";

const healthRecordSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      unique: true
    },

    bloodGroup: {
      type: String,
      default: ""
    },

    allergies: [
      {
        name: String,
        reaction: String
      }
    ],

    conditions: [
      {
        name: String,
        diagnosedOn: Date
      }
    ],

    medications: [
      {
        name: String,
        dosage: String
      }
    ],

    surgeries: [
      {
        name: String,
        date: Date
      }
    ],

    familyHistory: {
      type: String,
      default: ""
    },

    additionalNotes: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

const HealthRecord = mongoose.model(
  "HealthRecord",
  healthRecordSchema
);

export default HealthRecord;