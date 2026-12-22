
import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Settings,
  Menu,
  Bookmark,
  LogOut,
  X,
  Lock,
  Globe,
  LockIcon
} from "lucide-react";

import FollowButton from "../../follow/components/FollowButton";
import { AuthContext } from "../../auth/context/auth.context.jsx";
import api from "../../api.js";

const ProfileHeader = ({
  profile,
  currentUser,
  postsCount = 0,
  followersCount = 0,
  followingCount = 0,
  onShowList,
  onEdit
}) => {

  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);

  const [showMenu, setShowMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isPrivate, setIsPrivate] = useState(
    profile?.isPrivate || false
  );
  const [privacyLoading, setPrivacyLoading] = useState(false);

  useEffect(() => {
    setIsPrivate(profile?.isPrivate || false);
  }, [profile?.isPrivate]);

  if (!profile) return null;

  const isOwnProfile =
    profile._id === currentUser?._id ||
    profile._id === currentUser?.id;

  // Logout
  const handleLogout = async () => {
    try {
      setShowMenu(false);
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Update Public / Private Account
  const handlePrivacyToggle = async () => {
    const newPrivacy = !isPrivate;

    try {
      setPrivacyLoading(true);

      const response = await api.patch(
        "/user/update-privacy",
        {
          isPrivate: newPrivacy
        }
      );

      const updatedUser = response.data.data.user;
      setIsPrivate(updatedUser.isPrivate);

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.message ||
        "Unable to update privacy settings"
      );

    } finally {
      setPrivacyLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8">

      <div className="flex flex-col sm:flex-row gap-6 sm:gap-12 items-center sm:items-start">

        {/* Profile Image */}
        <div className="shrink-0">
          <img
            src={profile.profileImage}
            alt={profile.username}
            className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover ring-2 ring-[#6366f1] ring-offset-4 ring-offset-[#09090b]"
          />
        </div>

        {/* User Details */}
        <div className="flex-1 w-full space-y-5">

          {/* Username and Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">

            <div className="flex items-center justify-center sm:justify-start gap-3">

              <h2 className="text-2xl font-semibold text-white">
                {profile.username}
              </h2>

              {/* Menu - Own Profile */}
              {isOwnProfile && (
                <div className="relative md:hidden">

                  <button
                    onClick={() => setShowMenu(!showMenu)}
                    className="p-2 rounded-full hover:bg-[#1c1c21] text-[#e4e4e7] transition"
                  >
                    <Menu size={23} />
                  </button>

                  {showMenu && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowMenu(false)}
                      />

                      <div className="absolute right-0 top-12 z-50 w-48 bg-[#141417] border border-[#27272a] rounded-xl shadow-xl p-2">

                        <button
                          onClick={() => {
                            setShowMenu(false);
                            navigate("/saved");
                          }}
                          className="flex items-center gap-3 w-full px-3 py-3 rounded-lg hover:bg-[#1c1c21] text-[#e4e4e7] transition"
                        >
                          <Bookmark size={20} />
                          <span className="text-sm font-medium">
                            Saved
                          </span>
                        </button>

                        <button
                          onClick={() => {
                            setShowMenu(false);
                            navigate("/update-password");
                          }}
                          className="flex items-center gap-3 w-full px-3 py-3 rounded-lg hover:bg-[#1c1c21] text-[#e4e4e7] transition"
                        >
                          <LockIcon size={20} />
                          <span className="text-sm font-medium">
                            Update-Password
                          </span>
                        </button>

                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-3 w-full px-3 py-3 rounded-lg hover:bg-red-500/10 text-red-400 transition"
                        >
                          <LogOut size={20} />
                          <span className="text-sm font-medium">
                            Log out
                          </span>
                        </button>

                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Profile Actions */}
            <div className="flex gap-3">

              {isOwnProfile ? (
                <>
                  <button
                    onClick={onEdit}
                    className="px-4 bg-gradient-to-r from-[#8200db] to-[#ad46ff] hover:from-[#1d4ed8] hover:to-[#ad46ff]text-white py-2 rounded-lg font-semibold transition"
                  >
                    Edit Profile
                  </button>

                  <button
                    onClick={() => setShowSettings(true)}
                    className="p-2 rounded-lg bg-[#1c1c21] border border-[#27272a] hover:bg-[#27272a] text-[#e4e4e7] transition"
                    title="Settings"
                  >
                    <Settings size={22} />
                  </button>
                </>
              ) : (
                <>
                  <div className="flex-1">
                    <FollowButton username={profile.username} />
                  </div>

                  
                </>
              )}

            </div>
          </div>

          {/* Profile Stats */}
          <div className="flex justify-between sm:justify-start sm:gap-10 text-sm text-white">

            <div>
              <span className="font-bold">{postsCount}</span>
              <span className="ml-1 text-[#a1a1aa]">Posts</span>
            </div>

            <button
              onClick={() => onShowList("followers")}
              className="hover:text-[#a1a1aa] transition"
            >
              <span className="font-bold">{followersCount}</span>
              <span className="ml-1 text-[#a1a1aa]">Followers</span>
            </button>

            <button
              onClick={() => onShowList("following")}
              className="hover:text-[#a1a1aa] transition"
            >
              <span className="font-bold">{followingCount}</span>
              <span className="ml-1 text-[#a1a1aa]">Following</span>
            </button>

          </div>

          {/* Full Name and Bio */}
          <div className="space-y-1 text-center sm:text-left">

            <h3 className="font-semibold text-white">
              {profile.fullname}
            </h3>

            <p className="text-sm text-[#a1a1aa] whitespace-pre-wrap">
              {profile.bio || "No bio available"}
            </p>

          </div>

        </div>
      </div>

      {/* SETTINGS MODAL */}
      {showSettings && isOwnProfile && (
        <div
          className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4"
          onClick={() => setShowSettings(false)}
        >

          <div
            className="bg-[#141417] border border-[#27272a] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-[#27272a]">

              <h2 className="text-lg font-semibold text-white">
                Settings
              </h2>

              <button
                onClick={() => setShowSettings(false)}
                className="p-2 rounded-full hover:bg-[#1c1c21] text-[#a1a1aa] hover:text-white transition"
              >
                <X size={21} />
              </button>

            </div>

            {/* Privacy Settings */}
            <div className="p-5">

              <h3 className="text-sm font-semibold text-[#a1a1aa] mb-4 uppercase tracking-wider">
                Account Privacy
              </h3>

              <div className="flex items-center justify-between gap-4">

                <div className="flex items-center gap-3">

                  <div className="p-3 bg-[#1c1c21] rounded-xl">

                    {isPrivate ? (
                      <Lock size={22} className="text-[#818cf8]" />
                    ) : (
                      <Globe size={22} className="text-green-400" />
                    )}

                  </div>

                  <div>

                    <p className="font-semibold text-white">
                      Private Account
                    </p>

                    <p className="text-xs text-[#a1a1aa] mt-1">
                      {isPrivate
                        ? "Only approved followers can see your posts."
                        : "Anyone can see your posts."}
                    </p>

                  </div>

                </div>

                {/* Toggle Button */}
                <button
                  role="switch"
                  aria-checked={isPrivate}
                  disabled={privacyLoading}
                  onClick={handlePrivacyToggle}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-300 shrink-0 disabled:opacity-50 ${
                    isPrivate
                      ? "bg-[#ad46ff]"
                      : "bg-[#52525b]"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${
                      isPrivate ? "left-7" : "left-1"
                    }`}
                  />
                </button>

              </div>

              <div className="mt-5 p-3 bg-[#1c1c21] border border-[#27272a] rounded-lg">

                <p className="text-xs text-[#a1a1aa]">
                  {privacyLoading
                    ? "Updating privacy settings..."
                    : isPrivate
                      ? "Your account is currently private."
                      : "Your account is currently public."}
                </p>

              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProfileHeader;
