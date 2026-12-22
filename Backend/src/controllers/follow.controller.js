import { followModel } from "../models/follow.model.js"
import notificationModel from "../models/notification.model.js"
import userModel from "../models/user.model.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

export const followController = asyncHandler(async (req, res) => {
    //j user follow korche
    const follower = req.user.username //A follow B
    //jake follow korche
    const followee = req.params.username //B

    if (follower === followee) {
        throw new ApiError(400, "You cannot follow yourself")
    }
  //B ache kina
    const targetUser = await userModel.findOne({ username: followee })
    if (!targetUser) {
        throw new ApiError(404, "User not found")
    }

    //age theke A follow kore rekheche kina B k
    const existingFollow = await followModel.findOne({ follower, followee })
    if (existingFollow) {
        if (existingFollow.status === "accepted") {
            throw new ApiError(409, "Already following this user")
        }
        if (existingFollow.status === "pending") {
            throw new ApiError(409, "Follow request already sent")
        }
//jodi status reject thake thle again follow re korbe acc private thake pending noito accepted dakhabe 
        existingFollow.status = targetUser.isPrivate ? "pending" : "accepted"
        await existingFollow.save()

         await notificationModel.create({
            recipient: targetUser._id,
            sender: req.user._id,
            type: targetUser.isPrivate
                ? "follow_request"
                : "new_follower"
        })


        const message = targetUser.isPrivate
            ? "Follow request sent successfully"
            : "User followed successfully"

        return res.status(200).json(
            new ApiResponse(200, { message, follow: existingFollow }, message)
        )
    }


    //jodi existingfollow na thake tokhun notun kore follow create hbe 
    const status = targetUser.isPrivate ? "pending" : "accepted"
    let follow
    try {
        follow = await followModel.create({ follower, followee, status })
    } catch (error) {
        if (error.code === 11000) {
            throw new ApiError(409, "Follow record already exists")
        }
        throw error
    }

     await notificationModel.create({
            recipient: targetUser._id,
            sender: req.user._id,
            type: targetUser.isPrivate
                ? "follow_request"
                : "new_follower"
        })

    const message = targetUser.isPrivate
        ? "Follow request sent successfully"
        : "User followed successfully"
    return res.status(201).json(
        new ApiResponse(201, { message, follow }, message)
    )
})

export const acceptFollowRequest = asyncHandler(async (req, res) => {
    
    const request = await followModel.findOne({
        _id: req.params.requestId,
        followee: req.user.username,
        status: "pending"
    })

    if (!request) {
        throw new ApiError(404, "Follow request not found")
    }

    request.status = "accepted"
    await request.save()

      const requester = await userModel.findOne({
        username: request.follower
    })

    if (requester) {

        await notificationModel.create({
            recipient: requester._id,
            sender: req.user._id,
            type: "follow_accepted"
        })

    }
    return res.status(200).json(
        new ApiResponse(200, {
            message: "Follow request accepted",
            request
        }, "Follow request accepted")
    )
})

export const rejectFollowRequest = asyncHandler(async (req, res) => {
    const request = await followModel.findOne({
        _id: req.params.requestId,
        followee: req.user.username,
        status: "pending"
    })

    if (!request) {
        throw new ApiError(404, "Follow request not found")
    }

    request.status = "rejected"
    await request.save()
    return res.status(200).json(
        new ApiResponse(200, {
            message: "Follow request rejected",
            request
        }, "Follow request rejected")
    )
})

export const unfollowUser = asyncHandler(async (req, res) => {
    const follow = await followModel.findOneAndDelete({
        follower: req.user.username,
        followee: req.params.username,
        status: { $in: ["accepted", "pending"] }
    })

    if (!follow) {
        throw new ApiError(404, "Follow record not found")
    }

    return res.status(200).json(
        new ApiResponse(200, {
            message: "Unfollowed successfully"
        }, "Unfollowed successfully")
    )
})

export const getFollowers = asyncHandler(async (req, res) => {
    //params theke username nebo
    //username dia user find korbo
    //follows search korbo jake follow korche tar usenamr r status er bases e 
    const { username } = req.params
    const user = await userModel.findOne({ username })
    if (!user) {
        throw new ApiError(404, "User not found")
    }

    const follows = await followModel.find({
        followee: username,
        status: "accepted"
    }).select("follower createdAt")

    const users = await userModel.find({
        username: { $in: follows.map(item => item.follower) }
    }).select("username fullname profileImage")

    return res.status(200).json(
        new ApiResponse(200, {
            message: "Followers fetched successfully",
            followers: users
        }, "Followers fetched successfully")
    )
})

export const getFollowing = asyncHandler(async (req, res) => {
    const { username } = req.params
    const user = await userModel.findOne({ username })
    if (!user) {
        throw new ApiError(404, "User not found")
    }

    const follows = await followModel.find({
        follower: username,
        status: "accepted"
    }).select("followee createdAt")

    const users = await userModel.find({
        username: { $in: follows.map(item => item.followee) }
    }).select("username fullname profileImage")

    return res.status(200).json(
        new ApiResponse(200, {
            message: "Following fetched successfully",
            following: users
        }, "Following fetched successfully")
    )
})

export const getFollowRequests = asyncHandler(async (req, res) => {
    
    const requests = await followModel.find({
        followee: req.user.username,
        status: "pending"
    }).select("follower createdAt")
    

    // Follows array theke prottek follower er username alada korchi
    const followerUsernames = requests.map((item) => {
        return item.follower;
    });

    // Follower der username diye User collection theke tader details khujchi
    const users = await userModel.find({
        username: { $in: followerUsernames }
    }).select("username fullname profileImage");

//sab request user er upor loop chalabe 
   const requestList = requests.map((request) => {

    // Request theke follower-er username nicchi
    const followerUsername = request.follower;

    // Users array theke oi follower-er details khুঁজছি
    const user = users.find((user) => {
        return user.username === followerUsername;
    });

    // Prottek request-er data return korchi
    return {
        requestId: request._id,
        createdAt: request.createdAt,
        user: user
    };
});



    return res.status(200).json(
        new ApiResponse(200, {
            message: "Follow requests fetched successfully",
            requests: requestList
        }, "Follow requests fetched successfully")
    )
})

export const checkFollowStatus = asyncHandler(async (req, res) => {
    const follow = await followModel.findOne({
        follower: req.user.username,
        followee: req.params.username
    }).select("status")

    return res.status(200).json(
        new ApiResponse(200, {
            message: "Follow status fetched successfully",
            status: follow?.status || "not_following"
        }, "Follow status fetched successfully")
    )
})
