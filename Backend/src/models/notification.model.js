
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({

    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },

    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },

    type: {
        type: String,
        enum: [
            "follow_request",
            "new_follower",
            "follow_accepted",
            "like",
            "comment",
            "new_post"
        ],
        required: true
    },

    post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "posts",
        default: null
    },

    comment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "comments",
        default: null
    },

    isRead: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});

notificationSchema.index({ recipient: 1, createdAt: -1 });

notificationSchema.index({ recipient: 1, isRead: 1 });

const notificationModel = mongoose.model(
    "notifications",
    notificationSchema
);

export default notificationModel;
