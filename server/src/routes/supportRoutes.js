import express from "express";
import {
  createSupportRequest,
  getMySupportRequests
} from "../controllers/supportController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, createSupportRequest);
router.get("/", authMiddleware, getMySupportRequests);

export default router;
