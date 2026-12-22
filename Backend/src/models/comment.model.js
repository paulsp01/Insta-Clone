import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({

    post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "posts",
        required: true
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },

    text: {
        type: String,
        required: true,
        trim: true
    },

    parentComment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "comments",
        default: null
    }

}, { timestamps: true });

commentSchema.virtual("replies", {
    ref: "comments",
    localField: "_id",
    foreignField: "parentComment"
});

commentSchema.set("toJSON", { virtuals: true });
commentSchema.set("toObject", { virtuals: true });

const commentModel = mongoose.model("comments", commentSchema);

export { commentModel };