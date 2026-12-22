import {  createContext, useState } from "react";
import api from "../../api.js";


export const CommentContext=createContext()

export const CommentProvider=({children})=>{
    const [loading,setLoading]=useState(false)

    const getComments=async (postId)=>{
        try {
            const res=await api.get(`/comments/${postId}`)
             return res.data.data.comments;
        } catch (error) {
             console.error(
                "Error fetching comments:",
                error.response?.data || error.message
            );

            throw error;
        }
    }

    const createComment=async (postId,text)=>{
        try {
            setLoading(true)
            const res=await api.post(`/comments/${postId}`,{text})
             return res.data.data.comment;
        } catch (error) {
            console.error(
                "Error creating comment:",
                error.response?.data || error.message
            );

            throw error;

        } finally {
            setLoading(false);
        }
    }

    const editComment = async (commentId, text) => {
        try {
            const res = await api.patch(
                `/comments/${commentId}`,
                { text }
            );

            return res.data.data.comment;

        } catch (error) {
            console.error("Error editing comment:", error);
            throw error;
        }
    };

     const deleteComment = async (commentId) => {
        try {
            const res = await api.delete(
                `/comments/${commentId}`
            );

            return res.data;
            
        } catch (error) {
            console.error("Error deleting comment:", error);
            throw error;
        }
    };


    const replyToComment = async (commentId, text) => {
    try {
        setLoading(true);

        const res = await api.post(
            `/comments/${commentId}/reply`,
            { text }
        );

        return res.data.data.reply;

    } catch (error) {
        console.error(
            "Error replying to comment:",
            error.response?.data || error.message
        );

        throw error;

    } finally {
        setLoading(false);
    }
};

    return (
        <CommentContext.Provider
            value={{
                loading,
                getComments,
                createComment,
                editComment,
                deleteComment,
                replyToComment
            }}
        >
            {children}
        </CommentContext.Provider>
    );
}