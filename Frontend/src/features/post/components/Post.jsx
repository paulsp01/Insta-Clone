
import React, {
  useContext,
  useState,
  useEffect,
  useOptimistic,
  useTransition,
} from "react";

import {
  Heart,
  MessageCircle,
  Bookmark,
} from "lucide-react";

import { postContext } from "../context/post.context.jsx";
import { SavedContext } from "../../saved/context/save.context.jsx";
import { FollowContext } from "../../follow/context/follow.context.jsx";

import CommentSection from "../../comment/components/CommentSection.jsx";

import { useNavigate } from "react-router-dom";

const Post = ({ user, post, currentUser }) => {

  const { likePost, unLikePost } = useContext(postContext);

  const {
    savePost,
    unSavePost,
    checkSavedPost,
  } = useContext(SavedContext);

  const {
    followUser,
    unfollowUser,
    checkFollowStatus,
  } = useContext(FollowContext);

  const [saved, setSaved] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  // Follow states
  const [followStatus, setFollowStatus] = useState("not_following");
  const [followLoading, setFollowLoading] = useState(false);
  const [showFollowMenu, setShowFollowMenu] = useState(false);

  const navigate = useNavigate();

  const [isLiked, setIsLiked] = useOptimistic(post.isLiked);

  const [isPending, startTransition] = useTransition();

  const isOwnPost = currentUser?._id === user?._id;

  // Check saved status
  useEffect(() => {
    let isMounted = true;

    const checkStatus = async () => {
      const result = await checkSavedPost(post._id);

      if (isMounted) {
        setSaved(result);
      }
    };

    if (post?._id) {
      checkStatus();
    }

    return () => {
      isMounted = false;
    };
  }, [post._id, checkSavedPost]);

  // Check follow status
  useEffect(() => {
    let isMounted = true;

    const checkStatus = async () => {
      try {
        const result = await checkFollowStatus(user.username);

        if (isMounted) {
          setFollowStatus(
            result?.status || result || "not_following"
          );
        }
      } catch (error) {
        console.log("Follow status error:", error);
      }
    };

    if (user?.username && currentUser?._id !== user?._id) {
      checkStatus();
    }

    return () => {
      isMounted = false;
    };

  }, [user?._id, user?.username, currentUser?._id, checkFollowStatus]);

  // Like
  const handleLikeToggle = () => {

    const newLikedStatus = !isLiked;

    startTransition(async () => {

      setIsLiked(newLikedStatus);

      try {

        if (newLikedStatus) {
          await likePost(post._id);
        } else {
          await unLikePost(post._id);
        }

      } catch (error) {
        console.log("Like error:", error);
      }

    });

  };

  // Save
  const handleSave = async () => {
    if (bookmarkLoading) return;

    setBookmarkLoading(true);

    try {
      if (saved) {
        const success = await unSavePost(post._id);

        if (success) setSaved(false);

      } else {
        const success = await savePost(post._id);

        if (success) setSaved(true);
      }

    } finally {
      setBookmarkLoading(false);
    }
  };

  // Follow
  const handleFollow = async () => {
    if (followLoading) return;

    setFollowLoading(true);

    try {
      await followUser(user.username);

      const result = await checkFollowStatus(user.username);

      setFollowStatus(
        result?.status || result || "not_following"
      );

    } catch (error) {
      console.log("Follow error:", error);
    } finally {
      setFollowLoading(false);
    }
  };

  // Unfollow
  const handleUnfollow = async () => {
    if (followLoading) return;

    setFollowLoading(true);

    try {
      await unfollowUser(user.username);

      setFollowStatus("not_following");
      setShowFollowMenu(false);

    } catch (error) {
      console.log("Unfollow error:", error);
    } finally {
      setFollowLoading(false);
    }
  };

  return (

    <div className="bg-[#141417] border border-[#27272a] rounded-lg overflow-hidden shadow-sm">

      {/* User Header */}
      <div className="flex items-center justify-between px-4 py-3">

        <div
          onClick={() => navigate(`/profile/${user?._id}`)}
          className="flex items-center gap-3 cursor-pointer"
        >

          <img
            src={user.profileImage}
            alt="profile"
            className="w-10 h-10 rounded-full object-cover"
          />

          <div>

            <p className="text-sm font-semibold text-white">
              {user.username}
            </p>

            <p className="text-xs text-[#71717a]">
              Kolkata, India
            </p>

          </div>

        </div>

        {/* Follow / Following */}
        {!isOwnPost && (

          <div className="relative">

            {followStatus === "not_following" ||
            followStatus === "rejected" ? (

              <button
                onClick={handleFollow}
                disabled={followLoading}
                className="text-sm font-semibold text-[#60a5fa] hover:text-[#93c5fd] disabled:opacity-50 transition-colors"
              >
                {followLoading ? "Please wait..." : "Follow"}
              </button>

            ) : (

              <button
                onClick={() => setShowFollowMenu((prev) => !prev)}
                disabled={followLoading}
                className="text-sm font-semibold text-[#d4d4d8] hover:text-white transition-colors"
              >
                {followStatus === "pending" ? "Requested" : "Following"}
              </button>

            )}

            {/* Unfollow Popup */}
            {showFollowMenu && (
              <>

                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowFollowMenu(false)}
                />

                <div className="absolute right-0 top-8 z-20 w-36 bg-[#1c1c21] border border-[#35353b] rounded-lg shadow-xl py-1">

                  <button
                    onClick={handleUnfollow}
                    disabled={followLoading}
                    className="w-full px-4 py-2 text-sm text-red-400 font-semibold text-left hover:bg-red-500/10 disabled:opacity-50 transition-colors"
                  >
                    {followStatus === "pending"
                      ? "Cancel Request"
                      : "Unfollow"}
                  </button>

                </div>

              </>
            )}

          </div>

        )}

      </div>

      {/* Post Image */}
      <div>
        <img
          src={post.image}
          alt="post"
          className="w-full aspect-square object-cover"
        />
      </div>

      {/* Post Actions */}
      <div className="px-4 pt-3 pb-4">

        <div className="flex items-center justify-between">

          <div className="flex items-center gap-4">

            {/* Like */}
            <Heart
              onClick={handleLikeToggle}
              className={`w-6 h-6 cursor-pointer transition ${
                isLiked
                  ? "fill-red-500 text-red-500"
                  : "text-[#e4e4e7] hover:text-[#a1a1aa]"
              } ${isPending ? "opacity-70" : ""}`}
            />

            {/* Comments */}
            <MessageCircle
              onClick={() => setShowComments((prev) => !prev)}
              className="w-6 h-6 cursor-pointer text-[#e4e4e7] hover:text-[#a1a1aa] transition"
            />

          </div>

          {/* Bookmark */}
          <Bookmark
            onClick={handleSave}
            className={`w-6 h-6 cursor-pointer transition ${
              saved
                ? "fill-white text-white"
                : "text-[#e4e4e7] hover:text-[#a1a1aa]"
            } ${
              bookmarkLoading
                ? "opacity-50 pointer-events-none"
                : ""
            }`}
          />

        </div>

        {/* Likes */}
        <p className="text-sm font-semibold text-white mt-3">
          {post.likesCount || 0} likes
        </p>

        {/* Caption */}
        <p className="text-sm mt-2 text-[#d4d4d8]">

          <span className="font-semibold text-white mr-2">
            {user.username}
          </span>

          {post.caption}

        </p>

        {/* Comments */}
        <p
          onClick={() => setShowComments((prev) => !prev)}
          className="text-sm text-[#71717a] hover:text-[#a1a1aa] mt-2 cursor-pointer transition-colors"
        >
          View all comments
        </p>

        {showComments && (
          <CommentSection
            postId={post._id}
            currentUser={currentUser}
          />
        )}

      </div>

    </div>

  );
};

export default Post;
