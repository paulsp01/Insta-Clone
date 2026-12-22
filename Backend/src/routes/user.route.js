import express from "express"

import { authenticate } from "../middleware/auth.middleware.js";
import {
    getCurrentUser,
    getProfileById,
    searchUsers,
    updatePrivacy,
    updateProfile
} from "../controllers/user.controller.js";
import { updatePasswordValidator} from "../validator.js/validator.js"
import upload from "../middleware/multer.js";


const userRouter = express.Router()

userRouter.get("/me", authenticate, getCurrentUser)
userRouter.get("/search", authenticate, searchUsers)
userRouter.patch(
    "/update-profile",
    authenticate,
    upload.single("profileImage"),
    updateProfile
);
userRouter.patch("/update-privacy", authenticate, updatePrivacy);
userRouter.get("/:id", getProfileById)

export { userRouter }
