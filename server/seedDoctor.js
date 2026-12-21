
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import connectDB from "./src/config/db.js";
import Doctor from "./src/models/Doctor.js";

const doctors = [
  {
    doctorId: "CC-DOC-AIIMS-001",
    name: "Dr. Anupam Dey",
    hospital: "AIIMS Bhubaneswar",
    email: "aiims-doctor-001@no-email.invalid",
    department: "General Medicine",
    specialization: "General Medicine",
    availableDays: [],
    timeSlots: [],
    isAvailable: false
  },
  {
    doctorId: "CC-DOC-AIIMS-002",
    name: "Dr. Arpita Nibedita Rout",
    hospital: "AIIMS Bhubaneswar",
    email: "aiims-doctor-002@no-email.invalid",
    department: "Dermatology",
    specialization: "Dermatology",
    availableDays: [],
    timeSlots: [],
    isAvailable: false
  },
  {
    doctorId: "CC-DOC-AIIMS-003",
    name: "Dr. Manoj Kumar Das",
    hospital: "AIIMS Bhubaneswar",
    email: "aiims-doctor-003@no-email.invalid",
    department: "Urology",
    specialization: "Urology",
    availableDays: [],
    timeSlots: [],
    isAvailable: false
  }
];

const seedDoctors = async () => {
  try {
    await connectDB();

    for (const doctorData of doctors) {
      await Doctor.updateOne(
        { doctorId: doctorData.doctorId },
        { $set: doctorData },
        { upsert: true, runValidators: true }
      );
    }

    console.log("Doctor profiles added/updated successfully!");

    const savedDoctors = await Doctor.find({
      doctorId: { $in: doctors.map(doctor => doctor.doctorId) }
    });

    console.log(savedDoctors);
  } catch (error) {
    console.error("Seeding error:", error.message);
  } finally {
    await mongoose.connection.close();
  }
};

seedDoctors();
