import postModel from "../models/post.model.js"
import userModel from "../models/user.model.js"
import { likeModel } from "../models/like.model.js"
import { followModel } from "../models/follow.model.js"
import { uploadImage } from "../config/cloudinary.js"
import fs from "node:fs/promises"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { commentModel } from "../models/comment.model.js"
import savedPostModel from "../models/savedPost.model.js";
import notificationModel from "../models/notification.model.js"
export const createPost = asyncHandler(async (req, res) => {
      console.log("CREATE POST CONTROLLER HIT");
    const file = req.file;

    if (!file) {
        throw new ApiError(400, "Image is required");
    }

    try {
        console.log("STEP 1: File received", file.path);

        const image = await uploadImage(file.path);
        console.log("STEP 2: Cloudinary upload successful");

        const post = await postModel.create({
            caption: req.body.caption,
            user: req.user._id,
            image: image.secure_url
        });

        console.log("STEP 3: Post saved successfully");

        return res.status(201).json(
            new ApiResponse(201, {
                message: "Post created successfully",
                post
            }, "Post created successfully")
        );

    } finally {
        await fs.rm(file.path, { force: true });
    }
});
export const getPostController = asyncHandler(async (req, res) => {
    const posts = await postModel.find()
        .populate("user", "username profileImage")
        .sort({ createdAt: -1 })

    return res.status(200).json(
        new ApiResponse(200, {
            message: "posts fetched successfully",
            posts
        }, "posts fetched successfully")
    )
})

export const getPostDetails = asyncHandler(async (req, res) => {
    const post = await postModel.findById(req.params.postId)
        .populate("user", "username profileImage")

    if (!post) {
        throw new ApiError(404, "post not found")
    }

    return res.status(200).json(
        new ApiResponse(200, {
            message: "post details fetched successfully",
            post
        }, "post details fetched successfully")
    )
})

export const likePostController = asyncHandler(async (req, res) => {
    //url dia post id nebo
    //user find korbo auth middleware dia
    //post find korbo post id dia
    //check korbo oi post r oi username er like age theke ache kina
    //na thakle create korbo like
    //response debo
    const { postId } = req.params
    if (!postId) {
        throw new ApiError(400, "Post id is required")
    }

    const user = await userModel.findById(req.user.id).select("username")
    if (!user) {
        throw new ApiError(404, "User not found")
    }

    const post = await postModel.findById(postId)
    if (!post) {
        throw new ApiError(404, "Post not found")
    }

    const existingLike = await likeModel.findOne({
        post: postId,
        user: user.username
    })
    if (existingLike) {
        throw new ApiError(400, "Post already liked")
    }

    const like = await likeModel.create({
        post: postId,
        user: user.username
    })
     
    //notification create korbo jodi user nijer post e na like kore
     if (post.user.toString() !== req.user._id.toString()) {

        await notificationModel.create({
            recipient: post.user,
            sender: req.user._id,
            type: "like",
            post: post._id
        })

    }

    return res.status(201).json(
        new ApiResponse(201, {
            message: "Post liked successfully",
            like
        }, "Post liked successfully")
    )
})

export const unLikePostController = asyncHandler(async (req, res) => {
     //user find korbo auth middleware dia
    //check korbo oi post r oi username er like age theke ache kina
    const user = await userModel.findById(req.user._id).select("username")
    if (!user) {
        throw new ApiError(404, "User not found")
    }

    const like = await likeModel.findOne({
        post: req.params.postId,
        user: user.username
    })
    if (!like) {
        throw new ApiError(400, "Post is not liked")
    }
   //like delete
    await likeModel.findByIdAndDelete(like._id)
    return res.status(200).json(
        new ApiResponse(200, {
            message: "post unliked successfully."
        }, "post unliked successfully.")
    )
})




export const getFeedController = asyncHandler(async (req, res) => {

    // Auth middleware theke current user-er ID niye user find korchi
    const user = await userModel.findById(req.user._id)
        .select("username")
        .lean();

   
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    // Current user jader follow koreche ebong jader request accepted, tader find korchi
    const follows = await followModel.find({
        follower: user.username,
        status: "accepted"
    }).select("followee");

    // Follow collection theke sob accepted following er username ber korchi
    const followingUsernames = follows.map(
        item => item.followee
    );

    // Sob public user, current user nijeke ebong accepted following-der find korchi
    const allowedUsers = await userModel.find({
        $or: [
            { isPrivate: false },
            { _id: req.user._id },
            //check kore database er usename ki followingUsernames arrayr modhay ache
            { username: { $in: followingUsernames } }
        ]
    }).select("_id");

    // Allowed user der post find korchi
   
    const posts = await postModel.find({
        user: {
            $in: allowedUsers.map(item => item._id)
        }
    })
        .sort({ createdAt: -1 })
        .populate("user", "username fullname profileImage")
        .lean();

    // Sob fetched post-er ID alada kore nicchi
    const postIds = posts.map(post => post._id);

   // Fetched post-gulor sob like find korchi
const likes = await likeModel.find({
    post: { $in: postIds }
})
    .select("user post")
    .lean();


// Prottek post-er total like count ber korchi
const likeCounts = Object.values(
    likes.reduce((acc, like) => {

        const postId = like.post.toString();

        if (!acc[postId]) {
            acc[postId] = {
                _id: like.post,
                count: 0
            };
        }

        acc[postId].count++;

        return acc;

    }, {})
);

    // Current user kon kon post like koreche seta Set er moddhe store korchi
   const likedPosts = likes
    .filter(like => like.user === user.username)
    .map(like => like.post.toString());

    // Prottek post-er ID-r sathe tar total like count Map-er moddhe store korchi
    const likesCountMap = new Map(
        likeCounts.map(item => [
            item._id.toString(),
            item.count
        ])
    );

    // Prottek post er sathe isLiked ebong likesCount property add korchi
    const feed = posts.map(post => ({
        ...post,
        // Current user post-ti like koreche kina seta check korchi
        isLiked: likedPosts.includes(post._id.toString()),

        // Post-er total like count nicchi, count na thakle 0 set korchi
        likesCount: likesCountMap.get(post._id.toString()) || 0
    }));

    // Final feed response frontend-e pathacchi
    return res.status(200).json(
        new ApiResponse(
            200,
            { posts: feed },
            "Feed fetched successfully"
        )
    );
});


export const deletePost = asyncHandler(async (req, res) => {

    const { postId } = req.params;
    const userId = req.user._id;

    const post = await postModel.findById(postId);

    if (!post) {
        throw new ApiError(404, "Post not found");
    }

    // Check post ownership
    if (post.user.toString() !== userId.toString()) {
        throw new ApiError(
            403,
            "You are not authorized to delete this post"
        );
    }

    // Delete related likes and comments
    await Promise.all([
    likeModel.deleteMany({ post: postId }),
    commentModel.deleteMany({ post: postId }),
    savedPostModel.deleteMany({ post: postId })
]);

    // Delete the post
    await postModel.findByIdAndDelete(postId);

    return res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Post deleted successfully"
        )
    );
});

export const editPost = asyncHandler(async (req, res) => {
    const { postId } = req.params
    const { caption } = req.body
    const userId = req.user._id

    if (caption === undefined) {
        throw new ApiError(400, "Caption is required")
    }

    const post = await postModel.findById(postId)
    if (!post) {
        throw new ApiError(404, "Post not found")
    }
    if (post.user.toString() !== userId.toString()) {
        throw new ApiError(403, "You cannot edit this post")
    }

    post.caption = caption
    await post.save()
    return res.status(200).json(
        new ApiResponse(200, {
            message: "Post updated successfully",
            post
        }, "Post updated successfully")
    )
})

export const getUserPosts = asyncHandler(async (req, res) => {
    const posts = await postModel.find({ user: req.params.userId })
        .populate("user", "username fullname profileImage")
        .sort({ createdAt: -1 })

    return res.status(200).json(
        new ApiResponse(200, {
            message: "User posts fetched successfully",
            posts
        }, "User posts fetched successfully")
    )
})

export const getFollowers = asyncHandler(async (req, res) => {
     // URL theke username nicchi
     // Follow collection theke user ke jara follow koreche
    // ebong jader request accepted tader find korchi
    const follows = await followModel.find({
        followee: req.params.username,
        status: "accepted"
    })

       // Follower-der username alada kore array banacchi
   
    const followerUsernames = follows.map(
        item => item.follower
    );
     // User collection theke oi username gulor user details find korchi
    const users = await userModel.find({
        username: { $in: followerUsernames }
    }).select("username fullname profileImage");

    return res.status(200).json(
        new ApiResponse(200, {
            message: "Followers fetched successfully",
            followers: users
        }, "Followers fetched successfully")
    )
})

export const getFollowing = asyncHandler(async (req, res) => {
    const follows = await followModel.find({
        follower: req.params.username,
        status: "accepted"
    })

     // Follower-der username alada kore array banacchi
   
    const followingUsernames  = follows.map(
        item => item.followee
    );
       // User collection theke oi username-gulor user details find korchi
    const users = await userModel.find({
        username: { $in: followingUsernames  }
    }).select("username fullname profileImage");


    return res.status(200).json(
        new ApiResponse(200, {
            message: "Following fetched successfully",
            following: users
        }, "Following fetched successfully")
    )
})


export const getExplorePosts = asyncHandler(async (req, res) => {

    const publicUsers = await userModel.find({
        isPrivate: false
    }).select("_id");

    const posts = await postModel.find({
        user: { $in: publicUsers.map(user => user._id) }
    })
        .populate("user", "username fullname profileImage")
        .sort({ createdAt: -1 })
        .limit(30)
        .lean();

    return res.status(200).json(
        new ApiResponse(
            200,
            { posts },
            "Explore posts fetched successfully"
        )
    );
});
