import mongoose from "mongoose";

const referralSchema = new mongoose.Schema(
  {
    referralId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true
    },

    referringDoctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
      index: true
    },

    sourceAppointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      default: null
    },

    fromDepartment: {
      type: String,
      trim: true,
      default: ""
    },

    fromHospital: {
      type: String,
      trim: true,
      default: ""
    },

    toDepartment: {
      type: String,
      required: true,
      trim: true
    },

    toHospital: {
      type: String,
      trim: true,
      default: ""
    },

    toDoctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      default: null,
      index: true
    },

    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000
    },

    priority: {
      type: String,
      enum: ["Routine", "Urgent", "Emergency"],
      default: "Routine"
    },

    status: {
      type: String,
      enum: ["Pending", "Accepted", "Completed", "Cancelled"],
      default: "Pending"
    }
  },
  {
    timestamps: true
  }
);

referralSchema.index({ referringDoctor: 1, patient: 1, createdAt: -1 });
referralSchema.index({ toDoctor: 1, createdAt: -1 });

const Referral = mongoose.model("Referral", referralSchema);

export default Referral;
