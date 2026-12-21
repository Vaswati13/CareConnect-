import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import patientRoutes from "./routes/patientRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import medicalReportRoutes from "./routes/medicalReportRoutes.js";
import healthRecordRoutes from "./routes/healthRecordRoutes.js";
import healthTrackingRoutes from "./routes/healthTrackingRoutes.js";
import queueRoutes from "./routes/queueRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import hospitalRoutes from "./routes/hospitalRoutes.js";
import supportRoutes from "./routes/supportRoutes.js";
import { ensureSampleHospitalsSeeded } from "./controllers/hospitalController.js";
import { normalizeLegacyAppointmentDoctors } from "./controllers/doctorController.js";
import adminRoutes from "./routes/adminRoutes.js";
const app = express();



app.get("/", (req, res) => {
  res.send("Welcome to CareConnect API!");
});
app.use(cors());
app.use(express.json());
app.use("/api/patients", patientRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/medical-reports", medicalReportRoutes);
app.use("/api/health-records", healthRecordRoutes);
app.use("/api/health-tracking", healthTrackingRoutes);
app.use("/api/queue", queueRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/hospitals", hospitalRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/admin", adminRoutes);

const startServer = async () => {
  try {
    await connectDB();
    await ensureSampleHospitalsSeeded();
    await normalizeLegacyAppointmentDoctors();

    app.listen(process.env.PORT || 5000, () => {
      console.log("CareConnect Server Running on Port 5000");
    });
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

startServer();