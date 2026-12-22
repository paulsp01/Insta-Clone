
import mongoose from "mongoose";

import postModel from "../models/post.model.js";
import userModel from "../models/user.model.js";
import { followModel } from "../models/follow.model.js";
import { commentModel } from "../models/comment.model.js";

import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";


export const checkPostPrivacy = asyncHandler(async (req, res, next) => {

    let postId = req.params.postId;

    // If route contains commentId, find its original post
    if (!postId && req.params.commentId) {

        const comment = await commentModel.findById(
            req.params.commentId
        ).select("post");

        if (!comment) {
            throw new ApiError(404, "Comment not found");
        }

        postId = comment.post;
    }

    if (!postId || !mongoose.isValidObjectId(postId)) {
        throw new ApiError(400, "Invalid post ID");
    }

    const post = await postModel.findById(postId)
        .select("user");

    if (!post) {
        throw new ApiError(404, "Post not found");
    }

    const owner = await userModel.findById(post.user)
        .select("username isPrivate");

    if (!owner) {
        throw new ApiError(404, "User not found");
    }

    // Public account: everyone can access
    if (!owner.isPrivate) {
        req.post = post;
        return next();
    }

    // Account owner can access own post
    if (owner._id.toString() === req.user._id.toString()) {
        req.post = post;
        return next();
    }

    // Get logged-in user's username
    const viewer = await userModel.findById(req.user._id)
        .select("username");

    if (!viewer) {
        throw new ApiError(404, "User not found");
    }

    // Check accepted follow relationship
    const follow = await followModel.findOne({
        follower: viewer.username,
        followee: owner.username,
        status: "accepted"
    });

    if (!follow) {
        throw new ApiError(403, "This account is private");
    }

    req.post = post;

    next();
});


// Check access to another user's profile posts
export const checkProfilePrivacy = asyncHandler(async (req, res, next) => {

    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
        throw new ApiError(400, "Invalid user ID");
    }

    const owner = await userModel.findById(userId)
        .select("username isPrivate");

    if (!owner) {
        throw new ApiError(404, "User not found");
    }

    // Public account
    if (!owner.isPrivate) {
        return next();
    }

    // Own profile
    if (owner._id.toString() === req.user._id.toString()) {
        return next();
    }

    const viewer = await userModel.findById(req.user._id)
        .select("username");

    if (!viewer) {
        throw new ApiError(404, "User not found");
    }

    const follow = await followModel.findOne({
        follower: viewer.username,
        followee: owner.username,
        status: "accepted"
    });

    if (!follow) {
        throw new ApiError(403, "This account is private");
    }

    next();
});
