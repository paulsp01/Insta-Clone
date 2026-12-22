import express from "express"
import {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
  updatePassword,
} from "../controllers/auth.controller.js"

import { authenticate } from "../middleware/auth.middleware.js";
const authRouter=express.Router()

import { validate } from "../middleware/validator.middleware.js";
import { forgotPasswordValidator, loginUserValidator, resetPasswordValidator, updatePasswordValidator, userRegistrationValidator } from "../validator.js/validator.js";

authRouter.post(
    "/register",
    ...userRegistrationValidator(),
    validate,
    register
);

authRouter.post(
    "/login",
    ...loginUserValidator(),
    validate,
    login
);


authRouter.post("/logout", authenticate, logout)
authRouter.post("/forgot-password",...forgotPasswordValidator(),validate, forgotPassword);

authRouter.post("/reset-password/:token",resetPasswordValidator(),validate, resetPassword);

authRouter.patch("/update-password", authenticate,updatePasswordValidator(),validate, updatePassword);

export {authRouter}