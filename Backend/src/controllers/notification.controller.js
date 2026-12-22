
import mongoose from "mongoose";

import notificationModel from "../models/notification.model.js";

import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";


// GET ALL NOTIFICATIONS
export const getNotifications = asyncHandler(async (req, res) => {

    const userId = req.user._id;

    const notifications = await notificationModel.find({
        recipient: userId
    })
        .sort({ createdAt: -1 })
        .limit(30)
        .populate("sender", "username fullname profileImage")
        .populate("post", "image caption")
        .populate("comment", "text")
        .lean();

    return res.status(200).json(
        new ApiResponse(
            200,
            { notifications },
            "Notifications fetched successfully"
        )
    );
});


// GET UNREAD NOTIFICATION COUNT
export const getUnreadCount = asyncHandler(async (req, res) => {

    const userId = req.user._id;

    const unreadCount = await notificationModel.countDocuments({
        recipient: userId,
        isRead: false
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            { unreadCount },
            "Unread notification count fetched successfully"
        )
    );
});


// MARK SINGLE NOTIFICATION AS READ
export const markAsRead = asyncHandler(async (req, res) => {

    const { notificationId } = req.params;

    const userId = req.user._id;

    if (!mongoose.isValidObjectId(notificationId)) {
        throw new ApiError(400, "Invalid notification ID");
    }

    const notification = await notificationModel.findOneAndUpdate(
        {
            _id: notificationId,
            recipient: userId
        },
        {
            $set: { isRead: true }
        },
        {
            new: true
        }
    );

    if (!notification) {
        throw new ApiError(404, "Notification not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            { notification },
            "Notification marked as read"
        )
    );
});


// MARK ALL NOTIFICATIONS AS READ
export const markAllAsRead = asyncHandler(async (req, res) => {

    const userId = req.user._id;

    const result = await notificationModel.updateMany(
        {
            recipient: userId,
            isRead: false
        },
        {
            $set: { isRead: true }
        }
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                modifiedCount: result.modifiedCount
            },
            "All notifications marked as read"
        )
    );
});


// DELETE NOTIFICATION
export const deleteNotification = asyncHandler(async (req, res) => {

    const { notificationId } = req.params;

    const userId = req.user._id;

    if (!mongoose.isValidObjectId(notificationId)) {
        throw new ApiError(400, "Invalid notification ID");
    }

    const notification = await notificationModel.findOneAndDelete({
        _id: notificationId,
        recipient: userId
    });

    if (!notification) {
        throw new ApiError(404, "Notification not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Notification deleted successfully"
        )
    );
});
