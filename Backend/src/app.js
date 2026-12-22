import express from "express"
import dotenv from "dotenv"

dotenv.config({path:"./.env"})
import cors from "cors"
import cookieParser from "cookie-parser"
import path from "path"
import { fileURLToPath } from "url"

import connectToDB from "./config/db.js"
import { authRouter } from "./routes/auth.route.js"
import { postRouter } from "./routes/post.route.js"
import { userRouter } from "./routes/user.route.js"
import commentRouter from "./routes/comment.route.js"
import followRouter from "./routes/follow.route.js"
import { savedPostRouter } from "./routes/savedPost.route.js";
import notificationRouter from "./routes/notification.route.js";
import { ApiError } from "./utils/apiError.js"




const app=express()
app.use(express.json())

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
// Serve React frontend
app.use(express.static(path.join(__dirname, "dist")))

app.use(cookieParser())
app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://myinstaclone.vercel.app"
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

connectToDB()


app.use('/api/v1/auth',authRouter)
app.use('/api/v1/posts', postRouter)
app.use('/api/v1/user',userRouter)
app.use('/api/v1/comments', commentRouter)
app.use('/api/v1/follow', followRouter)
app.use('/api/v1/saved', savedPostRouter)
app.use('/api/v1/notifications', notificationRouter);


app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"))
})

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  const apiError = error instanceof ApiError
    ? error
    : new ApiError(500, "Internal server error")

  return res.status(apiError.statusCode).json(apiError)
})



const startServer = async () => {
    try {
        await connectToDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error);
        process.exit(1);
    }
};

startServer();

export default app;