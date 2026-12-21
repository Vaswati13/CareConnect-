
import dotenv from "dotenv";
dotenv.config();

import readline from "readline";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import Patient from "./models/Patient.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

const resetPassword = async () => {
  try {
    await connectDB();

    const email = (await ask("Enter registered email: "))
      .trim()
      .toLowerCase();

    const newPassword = await ask("Enter your new password: ");

    if (newPassword.length < 8) {
      console.log("Password must contain at least 8 characters.");
      return;
    }

    const patient = await Patient.findOne({ email });

    if (!patient) {
      console.log("Patient account not found.");
      return;
    }

    patient.passwordHash = await bcrypt.hash(newPassword, 12);
    await patient.save();

    console.log("Password reset successfully!");
    console.log("You can now login with your new password.");

  } catch (error) {
    console.error("Reset Error:", error.message);
  } finally {
    rl.close();
    await mongoose.connection.close();
  }
};

resetPassword();
