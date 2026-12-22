
import mongoose from "mongoose";

import savedPostModel from "../models/savedPost.model.js";
import postModel from "../models/post.model.js";

import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import userModel from "../models/user.model.js";
import { followModel } from "../models/follow.model.js";


export const savePost = asyncHandler(async (req, res) => {

    const { postId } = req.params;
    const userId = req.user._id;

    if (!mongoose.isValidObjectId(postId)) {
        throw new ApiError(400, "Invalid post ID");
    }


    const post = await postModel.findById(postId);

    if (!post) {
        throw new ApiError(404, "Post not found");
    }

    const existingSavedPost = await savedPostModel.findOne({
        user: userId,
        post: postId
    });

    if (existingSavedPost) {
        throw new ApiError(409, "Post already saved");
    }

    try {
        const savedPost = await savedPostModel.create({
            user: userId,
            post: postId
        });

        return res.status(201).json(
            new ApiResponse(
                201,
                { savedPost },
                "Post saved successfully"
            )
        );

    } catch (error) {

        // Handle duplicate request race condition
        if (error.code === 11000) {
            throw new ApiError(409, "Post already saved");
        }

        throw error;
    }
});



export const unSavePost = asyncHandler(async (req, res) => {

    const { postId } = req.params;
    const userId = req.user._id;

    if (!mongoose.isValidObjectId(postId)) {
        throw new ApiError(400, "Invalid post ID");
    }

    const savedPost = await savedPostModel.findOneAndDelete({
        user: userId,
        post: postId
    });

    if (!savedPost) {
        throw new ApiError(404, "Saved post not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Post removed from saved posts successfully"
        )
    );
});




export const getSavedPosts = asyncHandler(async (req, res) => {

    const userId = req.user._id;

    const viewer = await userModel.findById(userId)
        .select("username");

    const follows = await followModel.find({
        follower: viewer.username,
        status: "accepted"
    }).select("followee");

    const followingUsernames = follows.map(
        item => item.followee
    );

    const savedPosts = await savedPostModel.find({
        user: userId
    })
        .sort({ createdAt: -1 })
        .populate({
            path: "post",
            populate: {
                path: "user",
                select: "username fullname profileImage isPrivate"
            }
        })
        .lean();

    const validSavedPosts = savedPosts.filter(item => {

        if (!item.post || !item.post.user) {
            return false;
        }

        const owner = item.post.user;

        // Public posts
        if (!owner.isPrivate) {
            return true;
        }

        // Own posts
        if (owner._id.toString() === userId.toString()) {
            return true;
        }

        // Accepted followers
        return followingUsernames.includes(owner.username);
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            { savedPosts: validSavedPosts },
            "Saved posts fetched successfully"
        )
    );
});



export const checkSavedPost = asyncHandler(async (req, res) => {

    const { postId } = req.params;
    const userId = req.user._id;

    if (!mongoose.isValidObjectId(postId)) {
        throw new ApiError(400, "Invalid post ID");
    }

    const savedPost = await savedPostModel.exists({
        user: userId,
        post: postId
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                isSaved: Boolean(savedPost)
            },
            "Saved post status fetched successfully"
        )
    );
});
