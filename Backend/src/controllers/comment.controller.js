import mongoose from "mongoose"
import postModel from "../models/post.model.js"
import { commentModel } from "../models/comment.model.js"
import userModel from "../models/user.model.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import notificationModel from "../models/notification.model.js"

export const createComment = asyncHandler(async (req, res) => {
    //post id nebo url dia
    //user id nebo auth middleware dia
    //text nebo body theke
    //comment crate korbo
    const { postId } = req.params
    const userId = req.user._id 
    const text = req.body.text?.trim()

    if (!text) {
        throw new ApiError(400, "Comment cannot be empty")
    }

    if (!mongoose.Types.ObjectId.isValid(postId)) {
        throw new ApiError(400, "Invalid post ID")
    }

  const user = await userModel.findById(userId);

   if (!user) {
        throw new ApiError(404, "User not found")
    }
const post = await postModel.findById(postId);

   
    if (!post) {
        throw new ApiError(404, "Post not found")
    }

    const comment = await commentModel.create({
        post: postId,
        user: userId,
        text
    })

    //user nijei  comment korle notification pabena

     if (post.user.toString() !== userId.toString()) {

        await notificationModel.create({
            recipient: post.user,
            sender: userId,
            type: "comment",
            post: post._id,
            comment: comment._id
        })

    }

  
    const populatedComment = await commentModel
        .findById(comment._id)
        .populate("user", "username fullname profileImage")

    return res.status(201).json(
        new ApiResponse(201, {
            message: "Comment created successfully",
            comment: populatedComment
        }, "Comment created successfully")
    )
})

export const getPostComments = asyncHandler(async (req, res) => {
    //postid nebo url dia
    //post find korbo
    //comment find korbo
    const { postId } = req.params

    if (!mongoose.Types.ObjectId.isValid(postId)) {
        throw new ApiError(400, "Invalid post ID")
    }

    const post = await postModel.findById(postId)
    if (!post) {
        throw new ApiError(404, "Post not found")
    }

   const comments = await commentModel.find({
    post: postId,
    parentComment: null
})
.populate("user", "username fullname profileImage")
.populate({
    path: "replies",
    populate: {
        path: "user",
        select: "username fullname profileImage"
    }
})
.sort({ createdAt: -1 });
    return res.status(200).json(
        new ApiResponse(200, {
            message: "Comments fetched successfully",
            totalComments: comments.length,
            comments
        }, "Comments fetched successfully")
    )
})

export const editComment = asyncHandler(async (req, res) => {
    //comment id url dia nebo
    //user id nebo
    //text nebo body dia
    //comment find korbo
    const { commentId } = req.params
    const userId = req.user._id || req.user.id
    const text = req.body.text?.trim()

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
        throw new ApiError(400, "Invalid comment ID")
    }
    if (!text) {
        throw new ApiError(400, "Comment cannot be empty")
    }

    const comment = await commentModel.findById(commentId)
    if (!comment) {
        throw new ApiError(404, "Comment not found")
    }
    //jodi nijer comment na hoi edit korte parbona
    if (comment.user.toString() !== userId.toString()) {
        throw new ApiError(403, "You cannot edit this comment")
    }

    comment.text = text
    await comment.save()

    const updatedComment = await commentModel
        .findById(commentId)
        .populate("user", "username fullname profileImage")

    return res.status(200).json(
        new ApiResponse(200, {
            message: "Comment updated successfully",
            comment: updatedComment
        }, "Comment updated successfully")
    )
})

export const deleteComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params
    const userId = req.user._id || req.user.id

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
        throw new ApiError(400, "Invalid comment ID")
    }

    const comment = await commentModel.findById(commentId)
    if (!comment) {
        throw new ApiError(404, "Comment not found")
    }
    if (comment.user.toString() !== userId.toString()) {
        throw new ApiError(403, "You cannot delete this comment")
    }

   await commentModel.deleteMany({
    $or: [
        { _id: commentId },
        { parentComment: commentId }
    ]
});

    return res.status(200).json(
        new ApiResponse(200, {
            message: "Comment deleted successfully"
        }, "Comment deleted successfully")
    )
})



export const replyToComment = asyncHandler(async (req, res) => {

    const { commentId } = req.params;
    const userId = req.user._id;
    const text = req.body.text?.trim();

    if (!text) {
        throw new ApiError(400, "Reply cannot be empty");
    }

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
        throw new ApiError(400, "Invalid comment ID");
    }

    // Find parent comment
    const parentComment = await commentModel.findById(commentId);

    if (!parentComment) {
        throw new ApiError(404, "Comment not found");
    }

    // Prevent replying to another reply
    if (parentComment.parentComment) {
        throw new ApiError(
            400,
            "You can only reply to a main comment"
        );
    }

    // Create reply
    const reply = await commentModel.create({
        post: parentComment.post,
        user: userId,
        text,
        parentComment: parentComment._id
    });

    if (
    parentComment.user.toString() !== userId.toString()
) {
    await notificationModel.create({
        recipient: parentComment.user,
        sender: userId,
        type: "comment_reply",
        post: parentComment.post,
        comment: reply._id
    });
}

    // Populate user
    const populatedReply = await commentModel
        .findById(reply._id)
        .populate("user", "username fullname profileImage");

    return res.status(201).json(
        new ApiResponse(
            201,
            {
                reply: populatedReply
            },
            "Reply added successfully"
        )
    );

});