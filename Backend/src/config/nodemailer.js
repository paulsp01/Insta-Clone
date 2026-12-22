
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const mailHost = process.env.MAILTRAP_HOST;
const mailPort = Number(process.env.MAILTRAP_PORT);

const transporter = nodemailer.createTransport({
  host: mailHost,
  port: mailPort,
  secure: mailPort === 465,
  auth: {
    user: process.env.MAILTRAP_USERNAME,
    pass: process.env.MAILTRAP_PASSWORD,
  },
});

export const sendPasswordResetEmail = async (email, resetUrl) => {
  return await transporter.sendMail({
    from: process.env.MAILTRAP_SENDEREMAIL,
    to: email,
    subject: "Reset Your Password",
    text: `Click the following link to reset your password: ${resetUrl}

This link will expire in 20 minutes.

If you did not request a password reset, please ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif;">
        <h2>Password Reset Request</h2>
        <p>We received a request to reset your password.</p>
        <p>Click the button below to reset your password.</p>

        <a href="${resetUrl}"
           style="display:inline-block;
           padding:12px 20px;
           background:#ad46ff;
           color:white;
           text-decoration:none;
           border-radius:6px;">
           Reset Password
        </a>

        <p>This link will expire in 20 minutes.</p>
        <p>If you did not request this, please ignore this email.</p>
      </div>
    `,
  });
};
