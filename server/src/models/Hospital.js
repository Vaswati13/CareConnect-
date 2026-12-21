import mongoose from "mongoose";

const hospitalSchema = new mongoose.Schema(
  {
    hospitalId: {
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
    city: {
      type: String,
      required: true,
      trim: true
    },
    state: {
      type: String,
      required: true,
      trim: true,
      default: "Odisha"
    },
    address: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ["Government", "Private"],
      required: true
    },
    departments: {
      type: [String],
      default: []
    },
    consultationModes: {
      type: [String],
      enum: ["In-person", "Online"],
      default: ["In-person"]
    },
    phone: {
      type: String,
      default: ""
    },
    isSampleDirectory: {
      type: Boolean,
      default: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

const Hospital = mongoose.model("Hospital", hospitalSchema);

export default Hospital;
