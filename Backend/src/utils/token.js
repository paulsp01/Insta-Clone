import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { ApiError } from "./apiError.js";


export const generateAuthToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new ApiError(500, "Authentication configuration is missing");
  }

  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
};


export const generatePasswordResetToken = () => {
  const rawToken = crypto.randomBytes(32).toString("hex");

  const hashedToken = crypto
    .createHash("sha256")
    .update(rawToken)
    .digest("hex");

  const expiresAt = new Date(Date.now() + 20 * 60 * 1000);

  return { rawToken, hashedToken, expiresAt };
};


export const hashPasswordResetToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");