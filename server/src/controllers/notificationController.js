
import Notification from "../models/Notification.js";

// Get logged-in patient's notifications
export const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      patient: req.patientId
    }).sort({ createdAt: -1 });

    const unreadCount = await Notification.countDocuments({
      patient: req.patientId,
      isRead: false
    });

    res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      notifications
    });

  } catch (error) {
    console.error("Get Notifications Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch notifications."
    });
  }
};

// Mark one notification as read
export const markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        patient: req.patientId
      },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      notification
    });

  } catch (error) {
    console.error("Mark Notification Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update notification."
    });
  }
};

// Mark all notifications as read
export const markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        patient: req.patientId,
        isRead: false
      },
      { isRead: true }
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read."
    });

  } catch (error) {
    console.error("Mark All Notifications Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update notifications."
    });
  }
};
