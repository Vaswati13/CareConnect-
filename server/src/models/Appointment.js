import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: String,
      required: true,
      unique: true
    },

    bookingToken: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
    },

    clientRequestId: {
      type: String,
      default: null,
      index: true
    },

    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true
    },

    hospitalRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hospital",
      default: null
    },

    hospital: {
      type: String,
      required: true
    },

    department: {
      type: String,
      required: true
    },

    appointmentDate: {
      type: Date,
      required: true
    },

    timeSlot: {
      type: String,
      required: true
    },

    appointmentType: {
      type: String,
      enum: ["In-person", "Online"],
      required: true
    },

    reason: {
      type: String,
      required: true
    },

    previousMedicalHistory: {
      type: String,
      default: ""
    },

    reportUrl: {
      type: String,
      default: ""
    },

    attachedReportName: {
      type: String,
      default: ""
    },

    additionalNotes: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Cancelled", "Completed"],
      default: "Pending"
    },
    queueToken: {
  type: String,
  default: null
},

queueStatus: {
  type: String,
  enum: ["Not Checked In", "Waiting", "In Progress", "Completed"],
  default: "Not Checked In"
},

gender: {
  type: String,
  enum: ["Female", "Male", "Other", "Prefer not to say"],
  required: true
},

age: {
  type: Number,
  min: 0,
  max: 130,
  default: null
},

bloodGroup: {
  type: String,
  default: ""
},

emergencyContactName: {
  type: String,
  default: ""
},

emergencyContactPhone: {
  type: String,
  default: ""
},

address: {
  type: String,
  default: ""
},

symptoms: {
  type: [String],
  default: []
},

checkedInAt: {
  type: Date,
  default: null
}
  },
  { timestamps: true }
);

appointmentSchema.index({ doctor: 1, appointmentDate: 1 });
appointmentSchema.index({ doctor: 1, patient: 1 });
appointmentSchema.index({ doctor: 1, status: 1 });

const Appointment = mongoose.model(
  "Appointment",
  appointmentSchema
);

export default Appointment;