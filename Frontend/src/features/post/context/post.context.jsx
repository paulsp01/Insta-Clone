
import { createContext, useState } from "react";
import api from "../../api.js";

export const postContext = createContext();

export const PostProvider = ({ children }) => {

    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(false);
    const [feed, setFeed] = useState([]);

    // Get Feed
    const getFeed = async () => {
        try {
            setLoading(true);

            const response = await api.get("/posts/feed");

            const posts = response.data.data.posts;

            setFeed(posts);

            return posts;

        } catch (error) {
            console.error(
                "Error fetching feed:",
                error.response?.data || error.message
            );

            throw error;

        } finally {
            setLoading(false);
        }
    };

    // Create Post
    const createPost = async (imageFile, caption) => {
        try {
            setLoading(true);

            const formData = new FormData();

            formData.append("image", imageFile);
            formData.append("caption", caption);

            const response = await api.post(
                "/posts/create",
                formData
            );
    console.log(response)
            const newPost = response.data.data.post;

            setFeed(prev => [newPost, ...prev]);

            return newPost;

        } catch (error) {
            console.error(
                "Error creating post:",
                error.response?.data || error.message
            );

            throw error;

        } finally {
            setLoading(false);
        }
    };

    // Like Post
    const likePost = async (postId) => {
        try {
            const response = await api.post(
                `/posts/${postId}/like`
            );

            setFeed(prev =>
                prev.map(post =>
                    post._id === postId
                        ? {
                            ...post,
                            isLiked: true,
                            likesCount: (post.likesCount || 0) + 1
                        }
                        : post
                )
            );

            return response.data;

        } catch (error) {
            console.error(
                "Error liking post:",
                error.response?.data || error.message
            );

            throw error;
        }
    };

    // Unlike Post
    const unLikePost = async (postId) => {
        try {
            const response = await api.delete(
                `/posts/${postId}/like`
            );

            setFeed(prev =>
                prev.map(post =>
                    post._id === postId
                        ? {
                            ...post,
                            isLiked: false,
                            likesCount: Math.max(
                                0,
                                (post.likesCount || 0) - 1
                            )
                        }
                        : post
                )
            );

            return response.data;

        } catch (error) {
            console.error(
                "Error unliking post:",
                error.response?.data || error.message
            );

            throw error;
        }
    };

    return (
        <postContext.Provider
            value={{
                post,
                setPost,
                loading,
                setLoading,
                feed,
                setFeed,
                getFeed,
                createPost,
                likePost,
                unLikePost
            }}
        >
            {children}
        </postContext.Provider>
    );
};
