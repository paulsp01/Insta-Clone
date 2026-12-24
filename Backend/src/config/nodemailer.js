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
      <div style="background-color:#1c1c21;
                  padding:40px 20px;
                  font-family:Arial,sans-serif;
                  color:#ffffff;">

        <div style="max-width:450px;
                    margin:0 auto;
                    background-color:#26262e;
                    border:1px solid #374151;
                    border-radius:12px;
                    padding:30px;
                    text-align:center;">

          <h1 style="color:#ffffff;
                     font-size:28px;
                     margin-bottom:24px;">
            Instagram
          </h1>

          <h2 style="color:#ffffff;
                     font-size:20px;
                     margin-bottom:12px;">
            Password Reset Request
          </h2>

          <p style="color:#9ca3af;
                    font-size:14px;
                    line-height:1.6;">
            We received a request to reset your password.
          </p>

          <p style="color:#9ca3af;
                    font-size:14px;
                    line-height:1.6;">
            Click the button below to reset your password.
          </p>

          <a href="${resetUrl}"
             style="display:inline-block;
                    margin:16px 0;
                    padding:12px 28px;
                    background-color:#ad46ff;
                    background-image:linear-gradient(to right,#8200db,#ad46ff);
                    color:#ffffff;
                    font-size:14px;
                    font-weight:bold;
                    text-decoration:none;
                    border-radius:8px;">
             Reset Password
          </a>

          <p style="color:#c084fc;
                    font-size:13px;
                    margin-top:20px;">
            This link will expire in 20 minutes.
          </p>

          <p style="color:#9ca3af;
                    font-size:12px;
                    line-height:1.6;">
            If you did not request this, please ignore this email.
          </p>

        </div>
      </div>
    `,
  });
};