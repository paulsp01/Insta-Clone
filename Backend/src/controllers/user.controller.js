import userModel from "../models/user.model.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { uploadImage } from "../config/cloudinary.js";
import fs from "node:fs/promises";



export const searchUsers = asyncHandler(async (req, res) => {
    const query = req.query.query?.trim()
   
    if (!query) {
        throw new ApiError(400, "Search query is required")
    }

    const users = await userModel.find({
        $or: [
            { username: { $regex: query, $options: "i" } },
            { fullname: { $regex: query, $options: "i" } }
        ]
    })
        .select("username fullname profileImage bio")
        .limit(20)

    return res.status(200).json(
        new ApiResponse(200, {
            message: "Users fetched successfully",
            users
        }, "Users fetched successfully")
    )
})

export const getProfileById = asyncHandler(async (req, res) => {
    //url er id dia user find korbo
    //user fetch kore debo
    const user = await userModel.findById(req.params.id)
        .select("-password")

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    return res.status(200).json(
        new ApiResponse(200, {
            message: "User fetched successfully",
            user
        }, "User fetched successfully")
    )
})

export const getCurrentUser = asyncHandler(async (req, res) => {
    //authmiddleware the current user id dia user find korbo 
    //user fetch
    const user = await userModel.findById(req.user._id)
        .select("-password")

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    return res.status(200).json(
        new ApiResponse(200, {
            message: "Current user fetched successfully",
            user
        }, "Current user fetched successfully")
    )
})


export const updateProfile = asyncHandler(async (req, res) => {
//body theke data nebo

    const { fullname, username, bio } = req.body;

    //Je field-gulo update hobe segulo ekhane store korbo
    const updateData = {};


    if (fullname !== undefined) {
        if (!fullname.trim()) {
            throw new ApiError(400, "Full name cannot be empty");
        }

        updateData.fullname = fullname.trim();
    }

    if (username !== undefined) {

        const cleanUsername = username.trim();

        if (!cleanUsername) {
            throw new ApiError(400, "Username cannot be empty");
        }

        const existingUser = await userModel.findOne({
            username: cleanUsername,
            _id: { $ne: req.user._id }
        });

        if (existingUser) {
            throw new ApiError(409, "Username already exists");
        }

        updateData.username = cleanUsername;
    }

   
    if (bio !== undefined) {
        if (bio.length > 150) {
            throw new ApiError(400, "Bio cannot exceed 150 characters");
        }

        updateData.bio = bio.trim();
    }

  
 
   
    if (req.file) {
        try {
            const image = await uploadImage(
                req.file.path,
                "swar/profile-images"
            );

            updateData.profileImage = image.secure_url;

        } finally {
            await fs.rm(req.file.path, { force: true });
        }
    }

    // Database e logged-in user er profile update korbo
    const user = await userModel.findByIdAndUpdate(
        req.user._id,
        { $set: updateData },
        { new: true, runValidators: true }
    ).select("-password -refreshToken");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            { user },
            "Profile updated successfully"
        )
    );
});



export const updatePrivacy = asyncHandler(async (req, res) => {

    const { isPrivate } = req.body;

  
    if (typeof isPrivate !== "boolean") {
        throw new ApiError(
            400,
            "isPrivate must be a boolean value"
        );
    }

   
    const user = await userModel.findByIdAndUpdate(
        req.user._id,
        {
            $set: { isPrivate }
        },
        {
            new: true,
            runValidators: true
        }
    ).select("-password -refreshToken");

    if (!user) {
        throw new ApiError(404, "User not found");
    }
//Account public korle pending follow requests
    // automatically accept kore debo
    
    if (!isPrivate) {
        // Current user-ke jara follow request pathiyeche ebong jader request pending ache
        await followModel.updateMany(
            { followee: user.username, status: "pending" },
            { $set: { status: "accepted" } }
        );
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            { user },
            "Privacy settings updated successfully"
        )
    );

});
