
import { body } from "express-validator";

// Registration Validator
const userRegistrationValidator = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email Field cannot be empty")
            .isEmail()
            .withMessage("Email is Invalid"),

        body("username")
            .trim()
            .notEmpty()
            .withMessage("Username is required")
            .isLength({ min: 3, max: 20 })
            .withMessage("Username must be between 3 and 20 characters"),

        body("fullname")
            .trim()
            .notEmpty()
            .withMessage("Fullname is required"),

        body("password")
            .notEmpty()
            .withMessage("Password Field cannot be empty")
            .isLength({ min: 8, max: 30 })
            .withMessage("Password must be between 8 and 30 characters"),
    ];
};


// Login Validator
const loginUserValidator = () => {
    return [
        body("email")
            .optional({ values: "falsy" })
            .trim()
            .isEmail()
            .withMessage("Email is Invalid"),

        body("username")
            .optional({ values: "falsy" })
            .trim()
            .notEmpty()
            .withMessage("Username cannot be empty"),

        body("password")
            .notEmpty()
            .withMessage("Password Field cannot be empty"),
    ];
};


// Forgot Password Validator
const forgotPasswordValidator = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email Field cannot be empty")
            .isEmail()
            .withMessage("Email is Invalid"),
    ];
};


// Reset Password Validator
const resetPasswordValidator = () => {
    return [
        body("password")
            .notEmpty()
            .withMessage("Password Field cannot be empty")
            .isLength({ min: 8, max: 30 })
            .withMessage("Password must be between 8 and 30 characters"),

        body("confirmPassword")
            .notEmpty()
            .withMessage("Confirm Password is required"),
    ];
};


// Update Password Validator
const updatePasswordValidator = () => {
    return [
        body("oldPassword")
            .notEmpty()
            .withMessage("Old Password is required"),

        body("newPassword")
            .notEmpty()
            .withMessage("New Password is required")
            .isLength({ min: 8, max: 30 })
            .withMessage("Password must be between 8 and 30 characters"),

        body("confirmPassword")
            .notEmpty()
            .withMessage("Confirm Password is required"),
    ];
};


// Comment Validator
const commentValidator = () => {
    return [
        body("text")
            .trim()
            .notEmpty()
            .withMessage("Comment cannot be empty")
            .isLength({ max: 1000 })
            .withMessage("Comment cannot exceed 1000 characters"),
    ];
};


export {
    userRegistrationValidator,
    loginUserValidator,
    forgotPasswordValidator,
    resetPasswordValidator,
    updatePasswordValidator,
    commentValidator,
};
