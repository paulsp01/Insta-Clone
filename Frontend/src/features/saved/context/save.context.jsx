
import { createContext, useState } from "react";
import api from "../../api.js";

export const SavedContext = createContext();

export const SavedProvider = ({ children }) => {

    const [savedPosts, setSavedPosts] = useState([]);
    const [loading, setLoading] = useState(false);

    // Get all saved posts
    const getSavedPosts = async () => {
        try {
            setLoading(true);

            const response = await api.get("/saved");

            setSavedPosts(
                response.data.data.savedPosts || []
            );

        } catch (error) {
            console.log(
                "Get saved posts error:",
                error.response?.data || error.message
            );
        } finally {
            setLoading(false);
        }
    };


    // Save post
    const savePost = async (postId) => {
        try {
            await api.post(`/saved/${postId}`);

            return true;

        } catch (error) {
            console.log(
                "Save post error:",
                error.response?.data || error.message
            );

            return false;
        }
    };


    // Unsave post
    const unSavePost = async (postId) => {
        try {
            await api.delete(`/saved/${postId}`);

            setSavedPosts(prev =>
                prev.filter(item =>
                    item.post?._id !== postId
                )
            );

            return true;

        } catch (error) {
            console.log(
                "Unsave post error:",
                error.response?.data || error.message
            );

            return false;
        }
    };


    // Check saved status
    const checkSavedPost = async (postId) => {
        try {
            const response = await api.get(
                `/saved/${postId}/status`
            );

            return response.data.data.isSaved;

        } catch (error) {
            console.log(
                "Check saved post error:",
                error.response?.data || error.message
            );

            return false;
        }
    };


    return (
        <SavedContext.Provider
            value={{
                savedPosts,
                loading,
                getSavedPosts,
                savePost,
                unSavePost,
                checkSavedPost
            }}
        >
            {children}
        </SavedContext.Provider>
    );
};
