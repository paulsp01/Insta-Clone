
import express from "express";

import { authenticate } from "../middleware/auth.middleware.js";

import {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
} from "../controllers/notification.controller.js";


const notificationRouter = express.Router();

// All notification routes require authentication
notificationRouter.use(authenticate);

// Get all notifications
notificationRouter.get("/", getNotifications);

// Get unread notification count
notificationRouter.get("/unread-count", getUnreadCount);

// Mark all notifications as read
notificationRouter.patch("/read-all", markAllAsRead);

// Mark single notification as read
notificationRouter.patch("/:notificationId/read", markAsRead);

// Delete notification
notificationRouter.delete("/:notificationId", deleteNotification);


export default notificationRouter;
