
import React, { useEffect, useState, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Image, MoreHorizontal, Trash2 } from "lucide-react";

import FollowersList from "../../follow/components/FollowersList";
import FollowingList from "../../follow/components/FollowingList";
import api from "../../api.js";
import ProfileHeader from "../components/ProfileHeader";
import Navbar from "../../post/components/Navbar.jsx";
import { AuthContext } from "../../auth/context/auth.context.jsx";

const ProfilePage = ({ currentUser }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user } = useContext(AuthContext);
  const loggedInUser = currentUser || user;

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isPostsPrivate, setIsPostsPrivate] = useState(false);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [listType, setListType] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePostMenu, setActivePostMenu] = useState(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const profileRes = id
        ? await api.get(`/user/${id}`)
        : await api.get("/user/me");

      const fetchedUser = profileRes.data.data.user;

      setProfile(fetchedUser);

      try {
        const postRes = await api.get(
          `/posts/user/${fetchedUser._id}`
        );

        setPosts(postRes.data.data.posts || []);
        setIsPostsPrivate(false);

      } catch (postError) {
        if (postError.response?.status === 403) {
          setPosts([]);
          setIsPostsPrivate(true);
        } else {
          throw postError;
        }
      }

      const followerRes = await api.get(
        `/follow/${fetchedUser.username}/followers`
      );

      setFollowers(
        followerRes.data.data.followers || []
      );

      const followingRes = await api.get(
        `/follow/${fetchedUser.username}/following`
      );

      setFollowing(
        followingRes.data.data.following || []
      );

    } catch (error) {
      console.error(error);

      setError(
        error.response?.data?.message ||
        "Unable to load profile"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const isOwnProfile =
    profile?._id === loggedInUser?._id ||
    profile?._id === loggedInUser?.id;

  // Delete Post
  const handleDeletePost = async (postId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this post?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/posts/${postId}`);

      setPosts((prev) =>
        prev.filter((post) => post._id !== postId)
      );

      setActivePostMenu(null);

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.message ||
        "Unable to delete post"
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex justify-center items-center text-[#a1a1aa]">
        Loading profile...
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-[#09090b] flex justify-center items-center text-red-400">
        {error || "Profile not found"}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-white pb-10">

      <Navbar />

      <ProfileHeader
        profile={profile}
        currentUser={loggedInUser}
        postsCount={posts.length}
        followersCount={followers.length}
        followingCount={following.length}
        onShowList={setListType}
        onEdit={() => navigate("/edit-profile")}
      />

      <div className="max-w-5xl mx-auto px-4">

        {/* Divider */}
        <div className="border-t border-[#27272a] mt-6 mb-6" />

        {/* Posts Heading */}
        <div className="flex justify-center items-center gap-2 mb-6 text-sm font-semibold tracking-widest text-[#a1a1aa]">
          <Image size={17} />
          <span>POSTS</span>
        </div>

        {isPostsPrivate ? (

          <div className="text-center py-16 text-[#a1a1aa]">
            <h3 className="text-xl font-semibold text-white">
              This Account is Private
            </h3>

            <p className="text-sm mt-2">
              Follow this account to see their photos and videos.
            </p>
          </div>

        ) : posts.length === 0 ? (

          <div className="text-center py-16 text-[#a1a1aa]">

            <Image
              size={45}
              className="mx-auto mb-4 text-[#71717a]"
            />

            <h3 className="text-xl font-semibold text-white">
              No Posts Yet
            </h3>

            <p className="text-sm mt-2">
              {isOwnProfile
                ? "Share your first post with your followers."
                : "This user has not shared any posts yet."}
            </p>

          </div>

        ) : (

          <div className="grid grid-cols-3 gap-1 sm:gap-4">

            {posts.map((post) => (

              <div
                key={post._id}
                className="relative group aspect-square overflow-hidden bg-[#141417] rounded-sm sm:rounded-lg"
              >

                <img
                  src={post.image}
                  alt={post.caption || "Post"}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />

                {/* Post Options - Own Profile Only */}
                {isOwnProfile && (
                  <div className="absolute top-2 right-2">

                    <button
                      onClick={() =>
                        setActivePostMenu(
                          activePostMenu === post._id
                            ? null
                            : post._id
                        )
                      }
                      className="bg-black/60 p-2 rounded-full hover:bg-black/80 text-white transition"
                    >
                      <MoreHorizontal size={20} />
                    </button>

                    {activePostMenu === post._id && (

                      <div className="absolute right-0 top-11 z-30 w-40 bg-[#141417] border border-[#35353b] rounded-lg shadow-xl p-2">

                        <button
                          onClick={() =>
                            handleDeletePost(post._id)
                          }
                          className="flex items-center gap-2 w-full px-3 py-2 text-red-400 hover:bg-red-500/10 rounded-lg text-sm transition"
                        >
                          <Trash2 size={17} />
                          Delete Post
                        </button>

                      </div>

                    )}

                  </div>
                )}

              </div>

            ))}

          </div>

        )}

      </div>

      {/* Followers / Following Modal */}
      {listType && (

        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setListType(null)}
        >

          <div
            className="bg-[#141417] border border-[#27272a] rounded-xl p-5 w-full max-w-md max-h-[75vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="flex justify-between items-center mb-5">

              <h2 className="text-white font-semibold capitalize">
                {listType}
              </h2>

              <button
                onClick={() => setListType(null)}
                className="text-[#a1a1aa] hover:text-white text-xl transition"
              >
                ✕
              </button>

            </div>

            {listType === "followers" ? (
              <FollowersList
                username={profile.username}
                setListType={setListType}
              />
            ) : (
              <FollowingList
                username={profile.username}
                setListType={setListType}
              />
            )}

          </div>

        </div>

      )}

    </div>
  );
};

export default ProfilePage;
