import express from "express";

import {
    followController,
    unfollowUser,
    acceptFollowRequest,
    rejectFollowRequest,
    getFollowers,
    getFollowing,
    getFollowRequests,
    checkFollowStatus
} from "../controllers/follow.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

const followRouter = express.Router();

// Follow / Unfollow
followRouter.post("/:username/follow", authenticate, followController);
followRouter.delete("/:username/follow", authenticate, unfollowUser);

// Accept / Reject requests
followRouter.patch("/requests/:requestId/accept", authenticate, acceptFollowRequest);
followRouter.patch("/requests/:requestId/reject", authenticate, rejectFollowRequest);

// Get follow requests
followRouter.get("/requests", authenticate, getFollowRequests);

// Get followers / following
followRouter.get("/:username/followers", getFollowers);
followRouter.get("/:username/following", getFollowing);

// Check follow status
followRouter.get("/:username/status", authenticate, checkFollowStatus);

export default followRouter;