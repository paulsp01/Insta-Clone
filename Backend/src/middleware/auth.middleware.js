import jwt from "jsonwebtoken"
import userModel from "../models/user.model.js"
import { ApiError } from "../utils/apiError.js"

export const authenticate =async (req, res, next) => {
   try {
      const token=req.cookies.token
    
        if(!token){
            return res.status(401).json({
                message:"Token is not found"
            })
        }
    
        const decoded=jwt.verify(token,process.env.JWT_SECRET)
         if(!decoded){
            return res.status(401).json({
                message:"User not authorized"
            })
        }
        const user=await userModel.findById(decoded?.id).select("-password");
        if (!user) {
    throw new ApiError(401, "User not found");
}
if (
    user.passwordChangedAt &&
    decoded.iat * 1000 < user.passwordChangedAt.getTime()
) {
    throw new ApiError(401, "Password changed. Please login again");
}
     
        req.user=user
       next()
    
   } catch (error) {
     return next(new ApiError(401, "Invalid or expired token"));
   }
}
