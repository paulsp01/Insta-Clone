
import React, { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
  Heart,
  MessageCircle,
  UserPlus,
  Check,
  Trash2,
  Bell,
  ArrowLeft
} from "lucide-react";

import { NotificationContext } from "../context/notification.context.jsx";

const NotificationPage = () => {
  const {
    notifications,
    unreadCount,
    loading,
    error,
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification
  } = useContext(NotificationContext);

  const navigate = useNavigate();

  // Fetch notifications when page opens
  useEffect(() => {
    getNotifications().catch(err => {
      console.error(err);
    });
  }, [getNotifications]);

  // Notification message
  const getMessage = (notification) => {
    const username = notification.sender?.username || "Someone";

    switch (notification.type) {
      case "follow_request":
        return `${username} sent you a follow request`;

      case "new_follower":
        return `${username} started following you`;

      case "follow_accepted":
        return `${username} accepted your follow request`;

      case "like":
        return `${username} liked your post`;

      case "comment":
        return `${username} commented on your post`;

      default:
        return "You have a new notification";
    }
  };

 
  const getIcon = (type) => {
    switch (type) {
      case "like":
        return <Heart size={18} className="text-red-500" />;

      case "comment":
        return <MessageCircle size={18} className="text-blue-400" />;

      case "follow_request":
      case "new_follower":
        return <UserPlus size={18} className="text-indigo-400" />;

      case "follow_accepted":
        return <Check size={18} className="text-green-400" />;

      default:
        return <Bell size={18} className="text-[#a1a1aa]" />;
    }
  };

  // Time format
  const getTime = (date) => {
    const seconds = Math.floor(
      (Date.now() - new Date(date).getTime()) / 1000
    );

    if (seconds < 60) return "Just now";

    const minutes = Math.floor(seconds / 60);

    if (minutes < 60) return `${minutes}m`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `${hours}h`;

    const days = Math.floor(hours / 24);

    if (days < 7) return `${days}d`;

    return new Date(date).toLocaleDateString();
  };


  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await markAsRead(notification._id);
      }

      if (notification.type === "follow_request") {
        navigate("/follow-requests");
        return;
      }

      if (
        notification.type === "like" ||
        notification.type === "comment"
      ) {
        navigate("/feed");
        return;
      }

      if (notification.sender?._id) {
        navigate(`/profile/${notification.sender._id}`);
      }
    } catch (error) {
      console.error(
        "Notification click error:",
        error.response?.data || error.message
      );
    }
  };

  
  const handleDelete = async (e, notificationId) => {
    e.stopPropagation();

    try {
      await deleteNotification(notificationId);
    } catch (error) {
      console.error("Delete notification error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white pb-20 md:pb-5">

      {/* Header */}
      <div className="max-w-3xl mx-auto border-b border-[#27272a] px-5 py-5">
        <div className="flex items-center justify-between">

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-full hover:bg-[#1c1c21] transition"
              title="Go back"
            >
              <ArrowLeft size={22} className="text-[#e4e4e7]" />
            </button>

            <div>
              <h1 className="text-2xl font-bold text-white">
                Notifications
              </h1>

              <p className="text-sm text-[#a1a1aa] mt-1">
                {unreadCount} unread notifications
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="text-sm font-semibold text-[#60a5fa] hover:text-[#93c5fd] transition"
            >
              Mark all as read
            </button>
          )}

        </div>
      </div>

      {/* Notification List */}
      <div className="max-w-3xl mx-auto px-3">

        {loading && notifications.length === 0 && (
          <p className="text-center py-10 text-[#a1a1aa]">
            Loading notifications...
          </p>
        )}

        {error && (
          <p className="text-center py-5 text-red-400">
            {error}
          </p>
        )}

        {!loading && notifications.length === 0 && !error && (
          <div className="flex flex-col items-center justify-center py-20">
            <Bell size={45} className="text-[#71717a] mb-4" />

            <h2 className="text-lg font-semibold text-[#e4e4e7]">
              No notifications yet
            </h2>

            <p className="text-sm text-[#71717a] mt-1">
              When someone interacts with you, you'll see it here.
            </p>
          </div>
        )}

        {notifications.map(notification => (
          <div
            key={notification._id}
            onClick={() => handleNotificationClick(notification)}
            className={`flex items-center gap-3 p-4 border-b border-[#27272a] cursor-pointer transition hover:bg-[#1c1c21] ${
              !notification.isRead ? "bg-[#8200db]/10" : ""
            }`}
          >

            {/* Profile Image */}
            <div className="relative shrink-0">
              <img
                src={
                  notification.sender?.profileImage ||
                  "/default-avatar.png"
                }
                alt="Profile"
                className="w-12 h-12 rounded-full object-cover border border-[#35353b]"
              />
            </div>

            {/* Notification Content */}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-[#d4d4d8]">

                <span className="font-semibold text-white">
                  {notification.sender?.username || "Someone"}
                </span>

                {" "}

                {getMessage(notification).replace(
                  `${notification.sender?.username || "Someone"} `,
                  ""
                )}

                <span className="text-[#71717a] text-xs ml-2">
                  {getTime(notification.createdAt)}
                </span>

              </p>

              {notification.comment?.text && (
                <p className="text-xs text-[#a1a1aa] mt-1 truncate">
                  "{notification.comment.text}"
                </p>
              )}
            </div>

            {/* Post Thumbnail */}
            {notification.post?.image && (
              <img
                src={notification.post.image}
                alt="Post"
                className="w-11 h-11 object-cover rounded-md shrink-0"
              />
            )}

            {/* Notification Icon */}
            <div className="shrink-0">
              {getIcon(notification.type)}
            </div>

            {/* Unread Indicator */}
            {!notification.isRead && (
              <div className="w-2 h-2 bg-blue-500 rounded-full shrink-0" />
            )}

            {/* Delete */}
            <button
              onClick={(e) =>
                handleDelete(e, notification._id)
              }
              className="text-[#71717a] hover:text-red-400 p-1 transition"
              title="Delete notification"
            >
              <Trash2 size={17} />
            </button>

          </div>
        ))}

      </div>
    </div>
  );
};

export default NotificationPage;
