
import express from "express";
import upload from "../middleware/multer.js";

import { authenticate } from "../middleware/auth.middleware.js";

import {
    checkPostPrivacy,
    checkProfilePrivacy
} from "../middleware/privacy.middleware.js";

import {
    createPost,
    deletePost,
    editPost,
    getExplorePosts,
    getFeedController,
    getPostDetails,
    getUserPosts,
    likePostController,
    unLikePostController
} from "../controllers/post.controller.js";

const postRouter = express.Router();

postRouter.get("/feed", authenticate, getFeedController);

postRouter.get("/explore", authenticate, getExplorePosts);

postRouter.get(
    "/user/:userId",
    authenticate,
    checkProfilePrivacy,
    getUserPosts
);

postRouter.get(
    "/:postId",
    authenticate,
    checkPostPrivacy,
    getPostDetails
);

postRouter.post(
    "/create",

    (req, res, next) => {
        console.log("STEP 1: Request received");
        next();
    },

    authenticate,

    (req, res, next) => {
        console.log("STEP 2: Authentication successful");
        next();
    },

    upload.single("image"),

    (req, res, next) => {
        console.log("STEP 3: Multer successful");
        console.log("FILE:", req.file);
        next();
    },

    createPost
);
postRouter.post(
    "/:postId/like",
    authenticate,
    checkPostPrivacy,
    likePostController
);

postRouter.delete(
    "/:postId/like",
    authenticate,
    checkPostPrivacy,
    unLikePostController
);

postRouter.patch("/:postId", authenticate, editPost);

postRouter.delete("/:postId", authenticate, deletePost);

export { postRouter };
