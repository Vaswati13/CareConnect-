
import express from "express";

import {
  getMyNotifications,
  markNotificationRead,
  markAllNotificationsRead
} from "../controllers/notificationController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get patient notifications
router.get("/", authMiddleware, getMyNotifications);

// Mark one notification as read
router.put("/:id/read", authMiddleware, markNotificationRead);

// Mark all notifications as read
router.put("/read-all", authMiddleware, markAllNotificationsRead);

export default router;
