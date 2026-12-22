
import React, { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bookmark, ArrowLeft } from "lucide-react";

import { SavedContext } from "../context/save.context.jsx";
import { AuthContext } from "../../auth/context/auth.context.jsx";
import Post from "../../post/components/Post.jsx";

const SavedPost = () => {
  const navigate = useNavigate();

  const { user: currentUser } = useContext(AuthContext);

  const {
    savedPosts,
    loading,
    getSavedPosts
  } = useContext(SavedContext);

  useEffect(() => {
    getSavedPosts();
  }, []);

  return (
    <div className="min-h-screen bg-[#09090b] text-white">

      {/* Header */}
      <div className="bg-[#09090b] border-b border-[#27272a] sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">

          <ArrowLeft
            onClick={() => navigate(-1)}
            className="w-6 h-6 cursor-pointer text-[#e4e4e7] hover:text-[#60a5fa] transition"
          />

          <div>
            <h1 className="text-xl font-bold text-white">
              Saved Posts
            </h1>

            <p className="text-xs text-[#71717a]">
              Posts you've saved
            </p>
          </div>

        </div>
      </div>

      {/* Saved Posts */}
      <div className="max-w-xl mx-auto px-3 py-6">

        {loading ? (

          <div className="text-center py-10 text-[#a1a1aa]">
            Loading saved posts...
          </div>

        ) : savedPosts.length === 0 ? (

          <div className="bg-[#141417] border border-[#27272a] rounded-xl p-10 text-center">

            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full border-2 border-[#35353b] flex items-center justify-center">
                <Bookmark className="w-8 h-8 text-[#a1a1aa]" />
              </div>
            </div>

            <h2 className="text-lg font-semibold text-white">
              No Saved Posts Yet
            </h2>

            <p className="text-sm text-[#71717a] mt-2">
              Save posts you like, and you'll find them here.
            </p>

            <button
              onClick={() => navigate("/feed")}
              className="mt-5 px-5 py-2 bg-gradient-to-r from-[#8200db] to-[#ad46ff] text-white rounded-lg text-sm font-semibold hover:from-[#1d4ed8] hover:to-[#ad46ff]transition"
            >
              Explore Posts
            </button>

          </div>

        ) : (

          <div className="space-y-5">

            {savedPosts.map((item) => {

              const post = item.post;

              if (!post) return null;

              return (
                <Post
                  key={item._id}
                  post={post}
                  user={post.user}
                  currentUser={currentUser}
                />
              );

            })}

          </div>

        )}

      </div>

    </div>
  );
};

export default SavedPost;
