import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import connectDB from "./src/config/db.js";
import Hospital from "./src/models/Hospital.js";
import { SAMPLE_HOSPITALS } from "./src/data/hospitalSeedData.js";

const seedHospitals = async () => {
  try {
    await connectDB();

    for (const hospital of SAMPLE_HOSPITALS) {
      await Hospital.updateOne(
        { hospitalId: hospital.hospitalId },
        { $set: hospital },
        { upsert: true, runValidators: true }
      );
    }

    console.log(`Seeded/updated ${SAMPLE_HOSPITALS.length} directory hospitals.`);
  } catch (error) {
    console.error("Hospital Seeding Error:", error.message);
  } finally {
    await mongoose.connection.close();
  }
};

seedHospitals();
