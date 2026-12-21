import HealthRecord from "../models/HealthRecord.js";

// Get logged-in patient's health record
export const getHealthRecord = async (req, res) => {
  try {
    let record = await HealthRecord.findOne({
      patient: req.patientId
    });

    // Create an empty record if it doesn't exist
    if (!record) {
      record = await HealthRecord.create({
        patient: req.patientId
      });
    }

    res.status(200).json({
      success: true,
      record
    });

  } catch (error) {
    console.error("Get Health Record Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch health record."
    });
  }
};

// Update logged-in patient's health record
export const updateHealthRecord = async (req, res) => {
  try {
    const {
      bloodGroup,
      allergies,
      conditions,
      medications,
      surgeries,
      familyHistory,
      additionalNotes
    } = req.body;

    const record = await HealthRecord.findOneAndUpdate(
      { patient: req.patientId },
      {
        bloodGroup,
        allergies,
        conditions,
        medications,
        surgeries,
        familyHistory,
        additionalNotes
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    res.status(200).json({
      success: true,
      message: "Health record updated successfully.",
      record
    });

  } catch (error) {
    console.error("Update Health Record Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update health record."
    });
  }
};