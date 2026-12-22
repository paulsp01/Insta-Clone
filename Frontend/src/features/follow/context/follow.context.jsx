
import { createContext, useState,useCallback } from "react";
import api from "../../api.js";

export const FollowContext = createContext();

export const FollowProvider = ({ children }) => {

    const [loading, setLoading] = useState(false);

    const followUser = async (username) => {
        try {
            setLoading(true);

            const res = await api.post(
                `/follow/${username}/follow`
            );

            return res.data.data;

        } catch (error) {
            console.error(
                "Error following user:",
                error.response?.data || error.message
            );
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const unfollowUser = async (username) => {
        try {
            setLoading(true);

            const res = await api.delete(
                `/follow/${username}/follow`
            );

            return res.data.data;

        } catch (error) {
            console.error(
                "Error unfollowing user:",
                error.response?.data || error.message
            );
            throw error;
        } finally {
            setLoading(false);
        }
    };

    
  const checkFollowStatus = useCallback(async (username) => {
    try {
        const res = await api.get(`/follow/${username}/status`);
        return res.data.data.status;
    } catch (error) {
        console.error(
            "Error checking follow status:",
            error.response?.data || error.message
        );
        throw error;
    }
}, []);

    const getFollowers = async (username) => {
        try {
            const res = await api.get(
                `/follow/${username}/followers`
            );

            return res.data.data.followers;

        } catch (error) {
            console.error(
                "Error fetching followers:",
                error.response?.data || error.message
            );
            throw error;
        }
    };


    const getFollowing = async (username) => {
        try {
            const res = await api.get(
                `/follow/${username}/following`
            );

            return res.data.data.following;

        } catch (error) {
            console.error(
                "Error fetching following:",
                error.response?.data || error.message
            );
            throw error;
        }
    };

   
    const getFollowRequests = async () => {
        try {
            const res = await api.get("/follow/requests");

            return res.data.data.requests;

        } catch (error) {
            console.error(
                "Error fetching follow requests:",
                error.response?.data || error.message
            );
            throw error;
        }
    };

    const acceptFollowRequest = async (requestId) => {
        try {
            setLoading(true);

            const res = await api.patch(
                `/follow/requests/${requestId}/accept`
            );

            return res.data.data;

        } catch (error) {
            console.error(
                "Error accepting request:",
                error.response?.data || error.message
            );
            throw error;
        } finally {
            setLoading(false);
        }
    };


    const rejectFollowRequest = async (requestId) => {
        try {
            setLoading(true);

            const res = await api.patch(
                `/follow/requests/${requestId}/reject`
            );

            return res.data.data;

        } catch (error) {
            console.error(
                "Error rejecting request:",
                error.response?.data || error.message
            );
            throw error;
        } finally {
            setLoading(false);
        }
    };

    return (
        <FollowContext.Provider
            value={{
                loading,
                followUser,
                unfollowUser,
                checkFollowStatus,
                getFollowers,
                getFollowing,
                getFollowRequests,
                acceptFollowRequest,
                rejectFollowRequest
            }}
        >
            {children}
        </FollowContext.Provider>
    );
};
