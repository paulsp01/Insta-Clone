
import express from "express";

import {
    createComment,
    getPostComments,
    editComment,
    deleteComment,
    replyToComment
} from "../controllers/comment.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

import { checkPostPrivacy } from "../middleware/privacy.middleware.js";

const commentRouter = express.Router();

commentRouter.post(
    "/:postId",
    authenticate,
    checkPostPrivacy,
    createComment
);

commentRouter.get(
    "/:postId",
    authenticate,
    checkPostPrivacy,
    getPostComments
);

commentRouter.patch(
    "/:commentId",
    authenticate,
    checkPostPrivacy,
    editComment
);

commentRouter.delete(
    "/:commentId",
    authenticate,
    checkPostPrivacy,
    deleteComment
);

commentRouter.post(
    "/:commentId/reply",
    authenticate,
    checkPostPrivacy,
    replyToComment
);

export default commentRouter;
