import express from "express";
import { createHospital, getHospitals } from "../controllers/hospitalController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getHospitals);
router.post("/", authMiddleware, createHospital);

export default router;
