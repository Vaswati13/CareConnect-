import Hospital from "../models/Hospital.js";
import Counter from "../models/Counter.js";
import {
  DEPARTMENT_DIRECTORY,
  SAMPLE_HOSPITALS
} from "../data/hospitalSeedData.js";

export const ensureSampleHospitalsSeeded = async () => {
  try {
    const count = await Hospital.countDocuments();
    if (count === 0) {
      await Hospital.insertMany(SAMPLE_HOSPITALS, { ordered: false });
      console.log(`Seeded ${SAMPLE_HOSPITALS.length} sample directory hospitals.`);
    }
  } catch (error) {
    console.error("Hospital Seed Notice:", error.message);
  }
};

export const getHospitals = async (req, res) => {
  try {
    await ensureSampleHospitalsSeeded();

    const { search = "", city = "", type = "" } = req.query;
    const filter = { isActive: true };

    if (city && city.trim()) {
      filter.city = city.trim();
    }

    if (type && ["Government", "Private"].includes(type.trim())) {
      filter.type = type.trim();
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ name: regex }, { city: regex }, { address: regex }];
    }

    const hospitals = await Hospital.find(filter).sort({ name: 1 });
    const allActive = await Hospital.find({ isActive: true }).select("city");
    const cities = Array.from(
      new Set(allActive.map((item) => item.city).filter(Boolean))
    ).sort();

    res.status(200).json({
      success: true,
      count: hospitals.length,
      hospitals,
      cities,
      departmentDirectory: DEPARTMENT_DIRECTORY
    });
  } catch (error) {
    console.error("Get Hospitals Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to load hospital directory."
    });
  }
};

export const createHospital = async (req, res) => {
  try {
    const {
      name,
      city,
      state,
      address,
      type,
      departments,
      consultationModes,
      phone
    } = req.body;

    if (!name || !city || !address || !type) {
      return res.status(400).json({
        success: false,
        message: "Hospital name, city, address, and type are required."
      });
    }

    if (!["Government", "Private"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Hospital type must be Government or Private."
      });
    }

    const counter = await Counter.findOneAndUpdate(
      { _id: "hospital" },
      { $inc: { sequence: 1 } },
      { new: true, upsert: true }
    );

    const hospitalId = `CC-HSP-${String(counter.sequence).padStart(4, "0")}`;

    const hospital = await Hospital.create({
      hospitalId,
      name: name.trim(),
      city: city.trim(),
      state: state?.trim() || "Odisha",
      address: address.trim(),
      type,
      departments: Array.isArray(departments) ? departments : [],
      consultationModes:
        Array.isArray(consultationModes) && consultationModes.length > 0
          ? consultationModes
          : ["In-person"],
      phone: phone?.trim() || "",
      isSampleDirectory: false,
      isActive: true
    });

    res.status(201).json({
      success: true,
      message: "Hospital added to directory.",
      hospital
    });
  } catch (error) {
    console.error("Create Hospital Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to create hospital record."
    });
  }
};
// ADMIN: Get all hospitals with search and pagination
export const getAllHospitals = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit) || 10, 1),
      100
    );

    const search = (req.query.search || "").trim();
    const filter = {};

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { hospitalId: { $regex: safeSearch, $options: "i" } },
        { name: { $regex: safeSearch, $options: "i" } },
        { city: { $regex: safeSearch, $options: "i" } },
        { state: { $regex: safeSearch, $options: "i" } },
        { address: { $regex: safeSearch, $options: "i" } },
        { type: { $regex: safeSearch, $options: "i" } }
      ];
    }

    const totalHospitals = await Hospital.countDocuments(filter);

    const hospitals = await Hospital.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      success: true,
      hospitals,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalHospitals / limit),
        totalHospitals,
        limit
      }
    });
  } catch (error) {
    console.error("Admin Get Hospitals Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch hospitals."
    });
  }
};


// ADMIN: Get hospital details by Hospital ID
export const getHospitalById = async (req, res) => {
  try {
    const { hospitalId } = req.params;

    const hospital = await Hospital.findOne({ hospitalId });

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: "Hospital not found."
      });
    }

    return res.status(200).json({
      success: true,
      hospital
    });
  } catch (error) {
    console.error("Admin Get Hospital Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch hospital details."
    });
  }
};


// ADMIN: Update hospital details
export const updateHospital = async (req, res) => {
  try {
    const { hospitalId } = req.params;

    const allowedFields = [
      "name",
      "city",
      "state",
      "address",
      "type",
      "departments",
      "consultationModes",
      "phone"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.type && !["Government", "Private"].includes(updates.type)) {
      return res.status(400).json({
        success: false,
        message: "Hospital type must be Government or Private."
      });
    }

    if (
      updates.consultationModes &&
      (!Array.isArray(updates.consultationModes) ||
        updates.consultationModes.some(
          (mode) => !["In-person", "Online"].includes(mode)
        ))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid consultation mode."
      });
    }

    if (updates.departments && !Array.isArray(updates.departments)) {
      return res.status(400).json({
        success: false,
        message: "Departments must be an array."
      });
    }

    const hospital = await Hospital.findOneAndUpdate(
      { hospitalId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: "Hospital not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Hospital updated successfully.",
      hospital
    });
  } catch (error) {
    console.error("Admin Update Hospital Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update hospital."
    });
  }
};


// ADMIN: Change hospital active status
export const updateHospitalStatus = async (req, res) => {
  try {
    const { hospitalId } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false."
      });
    }

    const hospital = await Hospital.findOneAndUpdate(
      { hospitalId },
      { $set: { isActive } },
      { new: true, runValidators: true }
    );

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: "Hospital not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: `Hospital ${isActive ? "activated" : "deactivated"} successfully.`,
      hospital
    });
  } catch (error) {
    console.error("Admin Hospital Status Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update hospital status."
    });
  }
};