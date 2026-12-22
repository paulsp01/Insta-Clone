
import express from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { checkPostPrivacy } from "../middleware/privacy.middleware.js";

import {
    savePost,
    unSavePost,
    getSavedPosts,
    checkSavedPost
} from "../controllers/savedPost.controller.js";

const savedPostRouter = express.Router();

savedPostRouter.use(authenticate);

savedPostRouter.get("/", getSavedPosts);

savedPostRouter.get(
    "/:postId/status",
    checkPostPrivacy,
    checkSavedPost
);

savedPostRouter.post(
    "/:postId",
    checkPostPrivacy,
    savePost
);

// Allow users to remove saved posts even if access has changed
savedPostRouter.delete("/:postId", unSavePost);

export { savedPostRouter };
