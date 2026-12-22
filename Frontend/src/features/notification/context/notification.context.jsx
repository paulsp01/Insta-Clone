
import {
    createContext,
    useState,
    useEffect,
    useCallback,
    useContext
} from "react";

import api from "../../api.js";
import { AuthContext } from "../../auth/context/auth.context.jsx";

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {

    const { user } = useContext(AuthContext);

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);


    // GET ALL NOTIFICATIONS
    const getNotifications = useCallback(async () => {

        if (!user) return [];

        try {
            setLoading(true);
            setError(null);

            const res = await api.get("/notifications");

            const notificationList =
                res.data.data.notifications || [];

            setNotifications(notificationList);

            return notificationList;

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to fetch notifications"
            );

            console.error(
                "Notification fetch error:",
                error.response?.data || error.message
            );

            throw error;

        } finally {
            setLoading(false);
        }

    }, [user]);


    // GET UNREAD COUNT
    const getUnreadCount = useCallback(async () => {

        if (!user) return 0;

        try {

            const res = await api.get(
                "/notifications/unread-count"
            );

            const count = res.data.data.unreadCount || 0;

            setUnreadCount(count);

            return count;

        } catch (error) {

            console.error(
                "Unread count error:",
                error.response?.data || error.message
            );

            throw error;
        }

    }, [user]);


    // REFRESH NOTIFICATIONS
    const refreshNotifications = useCallback(async () => {

        if (!user) return;

        await Promise.all([
            getNotifications(),
            getUnreadCount()
        ]);

    }, [user, getNotifications, getUnreadCount]);


    // MARK SINGLE NOTIFICATION AS READ
    const markAsRead = async (notificationId) => {

        const notification = notifications.find(
            item => item._id === notificationId
        );

        if (!notification || notification.isRead) return;

        const res = await api.patch(
            `/notifications/${notificationId}/read`
        );

        setNotifications(prev =>
            prev.map(item =>
                item._id === notificationId
                    ? { ...item, isRead: true }
                    : item
            )
        );

        setUnreadCount(prev => Math.max(0, prev - 1));

        return res.data.data.notification;
    };


    // MARK ALL AS READ
    const markAllAsRead = async () => {

        const res = await api.patch(
            "/notifications/read-all"
        );

        setNotifications(prev =>
            prev.map(item => ({
                ...item,
                isRead: true
            }))
        );

        setUnreadCount(0);

        return res.data.data;
    };


    // DELETE NOTIFICATION
    const deleteNotification = async (notificationId) => {

        const notification = notifications.find(
            item => item._id === notificationId
        );

        await api.delete(
            `/notifications/${notificationId}`
        );

        setNotifications(prev =>
            prev.filter(item => item._id !== notificationId)
        );

        if (notification && !notification.isRead) {
            setUnreadCount(prev => Math.max(0, prev - 1));
        }

    };


    // INITIAL FETCH + POLLING
    useEffect(() => {

        if (!user) {
            setNotifications([]);
            setUnreadCount(0);
            return;
        }

        refreshNotifications().catch(error => {
            console.error("Notification refresh error:", error);
        });

        const interval = setInterval(() => {

            getUnreadCount().catch(error => {
                console.error("Unread polling error:", error);
            });

        }, 30000);

        return () => clearInterval(interval);

    }, [user, refreshNotifications, getUnreadCount]);


    return (
        <NotificationContext.Provider
            value={{
                notifications,
                unreadCount,
                loading,
                error,
                getNotifications,
                getUnreadCount,
                refreshNotifications,
                markAsRead,
                markAllAsRead,
                deleteNotification
            }}
        >
            {children}
        </NotificationContext.Provider>
    );

};
