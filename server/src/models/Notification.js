
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      default: null,
      index: true
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      default: null,
      index: true
    },

    recipientRole: {
      type: String,
      enum: ["patient", "doctor"],
      default: "patient",
      index: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    message: {
      type: String,
      required: true,
      trim: true
    },

    type: {
      type: String,
      enum: [
        "Appointment",
        "Queue",
        "Cancellation",
        "Referral",
        "FollowUp",
        "Prescription",
        "General"
      ],
      default: "General"
    },

    relatedPatient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      default: null
    },

    relatedAppointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      default: null
    },

    link: {
      type: String,
      trim: true,
      default: ""
    },

    isRead: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

notificationSchema.pre("validate", function () {
  if (!this.patient && !this.doctor) {
    this.invalidate(
      "patient",
      "Either a patient or doctor recipient is required."
    );
  }
});

notificationSchema.index({ doctor: 1, createdAt: -1 });
notificationSchema.index({ patient: 1, createdAt: -1 });

const Notification = mongoose.model(
  "Notification",
  notificationSchema
);

export default Notification;
