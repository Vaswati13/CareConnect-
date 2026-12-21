
import HealthTracking from "../models/HealthTracking.js";

// Add a new health entry
export const addHealthEntry = async (req, res) => {
  try {
    const {
      weight,
      systolicBP,
      diastolicBP,
      heartRate,
      bloodSugar,
      temperature,
      recordedAt,
      notes
    } = req.body;

    if (!recordedAt) {
      return res.status(400).json({
        success: false,
        message: "Measurement date is required."
      });
    }

    const entry = await HealthTracking.create({
      patient: req.patientId,
      weight,
      systolicBP,
      diastolicBP,
      heartRate,
      bloodSugar,
      temperature,
      recordedAt,
      notes
    });

    res.status(201).json({
      success: true,
      message: "Health entry saved successfully.",
      entry
    });

  } catch (error) {
    console.error("Add Health Entry Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to save health entry."
    });
  }
};

// Get logged-in patient's health history
export const getHealthHistory = async (req, res) => {
  try {
    const entries = await HealthTracking.find({
      patient: req.patientId
    }).sort({ recordedAt: -1 });

    res.status(200).json({
      success: true,
      count: entries.length,
      entries
    });

  } catch (error) {
    console.error("Get Health History Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch health history."
    });
  }
};
