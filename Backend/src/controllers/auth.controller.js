import userModel from "../models/user.model.js"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import crypto from "crypto"

import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { generateAuthToken, generatePasswordResetToken, hashPasswordResetToken } from "../utils/token.js"
import { comparePassword, hashPassword } from "../utils/password.js"
import { sendPasswordResetEmail } from "../config/nodemailer.js"


export const register=asyncHandler(async (req,res)=>{
    // 1.body theke sab data collect korlam
    // 2.email or username er bases find korbo user exist ache naki
    // 3.jodi exist thake thle error throw korbo
    // 4.password hash korbo
    // 5.user create korbo
    // 6.token generate korbo
    // 7.cookie te token set korbo
    // 8.response send korbo

    const {email,username,fullname,password,bio,profileImage}=req.body


    const isUserExist=await userModel.findOne({$or:[{email},{username}]})
   
  
   if (isUserExist) {
    return res.status(409).json(new ApiResponse(
        409,
        null,
        isUserExist.email === email
            ? "Email already exists"
            : "Username already exists"
    ))
}


    const hash= await hashPassword(password);
const user=await userModel.create({
    username: username.trim(),
    fullname: fullname.trim(),
    email: email.trim().toLowerCase(),
    password: hash,
    bio,
    profileImage,
})

 if (!user) {
    throw new ApiError(500, "Error while creating the User");
}

 

const token = generateAuthToken(user._id);
  user.refreshToken = token;
    await user.save({ validateBeforeSave: false });


  const option={
   httpOnly: true,
   secure: process.env.NODE_ENV === "production",
   sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
   path: "/",
    maxAge: 30 * 24 * 60 * 60 * 1000
 }
 
res.cookie("token",token,option)

return res.status(201).json(new ApiResponse(201, {user:{
      _id: user._id,
    username:user.username,
    fullname:user.fullname,
    email:user.email,
    bio:user.bio,
    profileImage:user.profileImage,
    
}}, "User created successfully"))
}
)





export const login=asyncHandler(async (req,res)=>{

    // 1.body theke sab data collect korlam
    // 2.username or email and password body theke pabo
    // 3.jodi exist thake  user k khuje bar korbe 
    // 4.password compare korbo
    // 5.token generate korbo
    // 6.cookie te token set korbo
    // 8.response send korbo
const username=req.body.username?.trim()
const email=req.body.email?.trim()
const {password}=req.body

    if((!username && !email) || !password){
        return res.status(400).json(new ApiResponse(
            400,
            null,
            "Username or email and password are required"
        ))
    }


    //jodi username and email dutoi thake thle dutoi maatch korbe sei query ta khujbo or jodi username thake only username kujhbo noito email kujhbo
    const userQuery=username && email
        ? {username,email}
        : username
            ? {username}
            : {email}
    const user=await userModel.findOne(userQuery)
   
    if(!user){
        return res.status(401).json(new ApiResponse(
            401,
            null,
            "Invalid username, email, or password"
        ))
    }

    const isPasswordMatch=await comparePassword(password,user.password)
    

    if(!isPasswordMatch){
        return res.status(401).json(new ApiResponse(
            401,
            null,
            "Invalid username, email, or password"
        ))
    }

  const option={
   httpOnly: true,
   secure: process.env.NODE_ENV === "production",
   sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
   path: "/",
   maxAge: 30 * 24 * 60 * 60 * 1000
 }

 const token = generateAuthToken(user._id);
  user.refreshToken = token;
    await user.save({ validateBeforeSave: false });
res.cookie("token",token,option)

return res.status(201).json(new ApiResponse(201, {user:{
      _id: user._id,
    username:user.username,
    email:user.email,
    bio:user.bio,
    profileImage:user.profileImage,
  
}}, "User logged in successfully"))

})

export const logout =asyncHandler(async (req, res) => {
    await userModel.findByIdAndUpdate(req.user._id,{
        $set:{
            refreshToken:undefined,
        }
    },{returnDocument:'after'})
     res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        path: "/",
         
    });
    return res.status(200).json(new ApiResponse(
        200,
        null,
        "User logged out successfully"
    ))
}
)



export const forgotPassword = asyncHandler(async (req, res) => {
    //body theke email take nebo
    //email dia requesteduser find korbo
    //password rest token generate korbo
    //requested user forgetpasswordtoken and forgetpasswordexpiry field ta hashed password r expiryat set korbo then save korbo
    //then nodemailor dia link send korbo user er email e password reset er jonno
    //response send korbo 
     const email = req.body.email?.trim().toLowerCase();

    if (!email) {
        throw new ApiError(400, "Email is required");
    }

   const requestedUser = await userModel.findOne({ email })
    .select("+forgotPasswordToken +forgotPasswordExpiry");
    if (!requestedUser) {
        throw new ApiError(404, "User not found with this email");
    }

   

  const { rawToken, hashedToken, expiresAt } =
    generatePasswordResetToken();


    requestedUser.forgotPasswordToken = hashedToken;
    requestedUser.forgotPasswordExpiry = expiresAt;

    await requestedUser.save({ validateBeforeSave: false });

     const resetUrl =
    `${process.env.FRONTEND_URL}/reset-password/${rawToken}`;


  try {
    await sendPasswordResetEmail(requestedUser.email, resetUrl);
  } catch (error) {
      console.log("MAILTRAP ERROR:", error);
    requestedUser.forgotPasswordToken = undefined;
    requestedUser.forgotPasswordExpiry = undefined;

    await requestedUser.save({ validateBeforeSave: false });

    throw new ApiError(500, "Unable to send password reset email");
  }

    return res.status(200).json(
        new ApiResponse(
            200,
           null,
            "Password reset token generated successfully"
        )
    );
});




export const resetPassword = asyncHandler(async (req, res) => {
    //url theke token nebo
    //body theke password nebo
    //token hash korbo
    //user find korbo sei hashedtoken er upor and token valid ache kina seta upor base kore
    //user khuje pele user password e new hashed password save hbe
    //tarpor sab token undefined kore debo
    //cookie clear kore debo jate password reset er por abr login kore dukhte pare
    const { token } = req.params;
    const { password, confirmPassword } = req.body;

    if (!token) {
        throw new ApiError(400, "Reset token is required");
    }

    if (!password || !confirmPassword) {
        throw new ApiError(400, "Password and confirm password are required");
    }

    if (password.length < 8) {
        throw new ApiError(400, "Password must be at least 8 characters long");
    }

    if (password !== confirmPassword) {
        throw new ApiError(400, "Password and confirm password do not match");
    }

    const hashedToken =hashPasswordResetToken(token)

    const user = await userModel.findOne({
        forgotPasswordToken: hashedToken,
        forgotPasswordExpiry: { $gt: Date.now() }
    }).select("+forgotPasswordToken +forgotPasswordExpiry +refreshToken");;

    if (!user) {
        throw new ApiError(400, "Invalid or expired reset token");
    }

    user.password = await hashPassword(password);

   
    user.forgotPasswordToken = undefined;
    user.forgotPasswordExpiry = undefined;
     user.refreshToken = undefined;

    await user.save({ validateBeforeSave: false });

    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        path: "/"
    });

     

    return res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Password has been reset successfully"
        )
    );
});



export const updatePassword = asyncHandler(async (req, res) => {
    //oldpassword newpassword confirmpassword body theke nebo
    //kichu case check korbo
    //user find korbo requested user e id dia
    //old password er sathe user j password save ache seta match korabo
    //user password e newpassword save hbe
    //token undefined korbo 
    //cookie clear kore debo jate login e fire jai
    //response send korbo
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmPassword) {
        throw new ApiError(400, "All password fields are required");
    }

    if (newPassword.length < 8) {
        throw new ApiError(400, "New password must be at least 8 characters long");
    }

    if (newPassword !== confirmPassword) {
        throw new ApiError(400, "New password and confirm password do not match");
    }

    if (oldPassword === newPassword) {
        throw new ApiError(400, "New password must be different from old password");
    }

    const user = await userModel.findById(req.user._id)
    .select("+refreshToken");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const isPasswordMatched = await comparePassword(oldPassword,user.password)

    if (!isPasswordMatched) {
        throw new ApiError(400, "Incorrect old password");
    }

   
    user.password = await hashPassword(newPassword);
    user.passwordChangedAt = new Date();
    user.refreshToken = undefined;

await user.save({ validateBeforeSave: false });

   
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        path: "/"
    })

    return res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Your password has been changed successfully"
        )
    );
});
