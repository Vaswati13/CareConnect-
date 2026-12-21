
import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    doctorId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      sparse: true
    },

    // Doctor login password (bcrypt hashed)
    passwordHash: {
      type: String,
      select: false
    },

    // Admin can activate or deactivate doctor account
    isActive: {
      type: Boolean,
      default: true
    },

    hospital: {
      type: String,
      required: true
    },

    department: {
      type: String,
      required: true
    },

    specialization: {
      type: String,
      required: true
    },

    availableDays: [
      {
        type: String
      }
    ],

    timeSlots: [
      {
        type: String
      }
    ],

    isAvailable: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

const Doctor = mongoose.model("Doctor", doctorSchema);

export default Doctor;
