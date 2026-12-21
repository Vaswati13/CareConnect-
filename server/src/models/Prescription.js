
import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema(
  {
    medicineName: {
      type: String,
      required: true,
      trim: true
    },

    dosage: {
      type: String,
      required: true,
      trim: true
    },

    frequency: {
      type: String,
      required: true,
      trim: true
    },

    duration: {
      type: String,
      required: true,
      trim: true
    },

    instructions: {
      type: String,
      trim: true,
      default: ""
    }
  },
  { _id: true }
);

const prescriptionSchema = new mongoose.Schema(
  {
    prescriptionId: {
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

    diagnosis: {
      type: String,
      trim: true,
      default: ""
    },

    medicines: {
      type: [medicineSchema],
      required: true,
      validate: {
        validator: function (medicines) {
          return medicines.length > 0;
        },
        message: "At least one medicine is required."
      }
    },

    generalInstructions: {
      type: String,
      trim: true,
      default: ""
    },

    followUpDate: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["Active", "Completed", "Cancelled"],
      default: "Active"
    }
  },
  {
    timestamps: true
  }
);

prescriptionSchema.index({ doctor: 1, patient: 1, createdAt: -1 });

const Prescription = mongoose.model(
  "Prescription",
  prescriptionSchema
);

export default Prescription;
