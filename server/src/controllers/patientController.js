
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Patient from "../models/Patient.js";
import Counter from "../models/Counter.js";

// =====================================
// 1. REGISTER PATIENT
// =====================================

export const registerPatient = async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;

    // Required field validation
    if (!name || !email || !phone || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    // Name validation
    if (name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must contain at least 2 characters."
      });
    }

    // Email validation
    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address."
      });
    }

    // Phone validation
    const normalizedPhone = phone.trim();

    if (!/^\+?[0-9]{10,15}$/.test(normalizedPhone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid phone number."
      });
    }

    // Password validation
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters."
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match."
      });
    }

    // Check existing patient
    const existingPatient = await Patient.findOne({
      $or: [
        { email: normalizedEmail },
        { phone: normalizedPhone }
      ]
    });

    if (existingPatient) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number is already registered."
      });
    }

    // Generate permanent Patient ID
    const year = new Date().getFullYear();

    const counter = await Counter.findOneAndUpdate(
      { _id: `patient-${year}` },
      { $inc: { sequence: 1 } },
      { new: true, upsert: true }
    );

    const patientId = `CC-PAT-${year}-${String(
      counter.sequence
    ).padStart(6, "0")}`;

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Save patient in MongoDB
    const patient = await Patient.create({
      patientId,
      name: name.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      passwordHash
    });

    return res.status(201).json({
      success: true,
      message: "Patient registered successfully!",
      patient: {
        patientId: patient.patientId,
        name: patient.name,
        email: patient.email,
        phone: patient.phone
      }
    });

  } catch (error) {
    console.error("Registration Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number is already registered."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to register patient."
    });
  }
};


// =====================================
// 2. LOGIN PATIENT
// =====================================

export const loginPatient = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find patient
    const patient = await Patient.findOne({
      email: normalizedEmail
    });

    if (!patient) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    // Verify password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      patient.passwordHash
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        patientId: patient._id.toString(),
        role: "patient"
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d"
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      patient: {
        patientId: patient.patientId,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        address: patient.address || "",
        age: patient.age ?? null,
        gender: patient.gender || ""
      }
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to login."
    });
  }
};


// =====================================
// 3. GET PATIENT PROFILE
// =====================================

export const getPatientProfile = async (req, res) => {
  try {
    const patient = await Patient.findById(
      req.patientId
    ).select("-passwordHash");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Patient profile fetched successfully.",
      patient: {
        patientId: patient.patientId,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        address: patient.address || "",
        age: patient.age ?? null,
        gender: patient.gender || "",
        preferences: patient.preferences || {
          appointmentNotifications: true,
          emailNotifications: false,
          smsReminders: true
        },
        createdAt: patient.createdAt
      }
    });

  } catch (error) {
    console.error("Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch patient profile."
    });
  }
};


// =====================================
// 4. UPDATE PATIENT PROFILE
// =====================================

export const updatePatientProfile = async (req, res) => {
  try {
    const { name, email, phone, address, age, gender } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name, email and phone are required."
      });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must contain at least 2 characters."
      });
    }

    if (!/^\+?[0-9]{10,15}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid phone number."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address."
      });
    }

    const updates = {
      name: name.trim(),
      email: normalizedEmail,
      phone: normalizedPhone
    };

    if (address !== undefined) {
      updates.address = typeof address === "string" ? address.trim() : "";
    }

    if (age !== undefined) {
      if (age === null || age === "") {
        updates.age = null;
      } else {
        const parsedAge = Number(age);
        if (!Number.isFinite(parsedAge) || parsedAge < 0 || parsedAge > 130) {
          return res.status(400).json({
            success: false,
            message: "Age must be between 0 and 130."
          });
        }
        updates.age = Math.round(parsedAge);
      }
    }

    if (gender !== undefined) {
      const allowedGenders = ["Female", "Male", "Other", "Prefer not to say", ""];
      if (!allowedGenders.includes(gender)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid gender."
        });
      }
      updates.gender = gender;
    }

    // Check duplicate email or phone
    const existingPatient = await Patient.findOne({
      _id: { $ne: req.patientId },
      $or: [
        { email: normalizedEmail },
        { phone: normalizedPhone }
      ]
    });

    if (existingPatient) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number is already registered."
      });
    }

    // Update patient details in MongoDB
    const patient = await Patient.findByIdAndUpdate(
      req.patientId,
      updates,
      {
        new: true,
        runValidators: true
      }
    ).select("-passwordHash");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully!",
      patient: {
        patientId: patient.patientId,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        address: patient.address || "",
        age: patient.age ?? null,
        gender: patient.gender || "",
        preferences: patient.preferences || {
          appointmentNotifications: true,
          emailNotifications: false,
          smsReminders: true
        },
        createdAt: patient.createdAt
      }
    });

  } catch (error) {
    console.error("Update Profile Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number is already registered."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update profile."
    });
  }
};

// =====================================
// 5. CHANGE PATIENT PASSWORD
// =====================================

export const changePatientPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmNewPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      return res.status(400).json({
        success: false,
        message: "All password fields are required."
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 6 characters."
      });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({
        success: false,
        message: "New passwords do not match."
      });
    }

    const patient = await Patient.findById(req.patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found."
      });
    }

    const isMatch = await bcrypt.compare(currentPassword, patient.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect."
      });
    }

    patient.passwordHash = await bcrypt.hash(newPassword, 10);
    await patient.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully."
    });
  } catch (error) {
    console.error("Change Password Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to change password."
    });
  }
};

// =====================================
// 6. UPDATE PATIENT PREFERENCES
// =====================================

export const updatePatientPreferences = async (req, res) => {
  try {
    const { appointmentNotifications, emailNotifications, smsReminders } = req.body;

    const patient = await Patient.findByIdAndUpdate(
      req.patientId,
      {
        preferences: {
          appointmentNotifications: Boolean(appointmentNotifications),
          emailNotifications: Boolean(emailNotifications),
          smsReminders: Boolean(smsReminders)
        }
      },
      { new: true }
    ).select("-passwordHash");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Preferences saved successfully.",
      preferences: patient.preferences
    });
  } catch (error) {
    console.error("Update Preferences Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save preferences."
    });
  }
};
// =====================================
// 7. ADMIN: GET ALL PATIENTS
// =====================================

export const getAllPatients = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
    const search = (req.query.search || "").trim();

    const filter = {};

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
        { phone: { $regex: safeSearch, $options: "i" } },
        { patientId: { $regex: safeSearch, $options: "i" } }
      ];
    }

    const totalPatients = await Patient.countDocuments(filter);

    const patients = await Patient.find(filter)
      .select("-passwordHash -__v")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      success: true,
      patients,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalPatients / limit),
        totalPatients,
        limit
      }
    });

  } catch (error) {
    console.error("Admin Get Patients Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch patients."
    });
  }
};


// =====================================
// 8. ADMIN: GET SINGLE PATIENT
// =====================================

export const getPatientById = async (req, res) => {
  try {
    const { patientId } = req.params;

    const patient = await Patient.findOne({ patientId })
      .select("-passwordHash -__v");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found."
      });
    }

    return res.status(200).json({
      success: true,
      patient
    });

  } catch (error) {
    console.error("Admin Get Patient Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch patient details."
    });
  }
};
