
import React, { useState, useContext, useRef } from "react";
import { ArrowLeft, ImagePlus } from "lucide-react";
import { postContext } from "../context/post.context.jsx";
import { useNavigate } from "react-router-dom";

const CreatePost = () => {
  const navigate = useNavigate();

  const { createPost, loading } = useContext(postContext);

  const [caption, setCaption] = useState("");
  const [image, setImage] = useState(null);

  const postImageInputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      alert("Please select an image");
      return;
    }

    const result = await createPost(image, caption);

    if (result) {
      navigate("/feed");
      setImage(null);
      setCaption("");
      postImageInputRef.current.value = "";
      alert("Post created successfully!");
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex justify-center items-center p-4">

      <form
        onSubmit={handleSubmit}
        className="bg-[#141417] border border-[#27272a] text-white w-full max-w-md p-6 rounded-xl shadow-xl"
      >

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg text-[#e4e4e7] hover:bg-[#1c1c21] transition"
          >
            <ArrowLeft size={22} />
          </button>

          <h2 className="text-xl font-semibold text-white">
            Create New Post
          </h2>
        </div>

        {/* Select Image */}
        <label className="block text-sm font-medium text-[#e4e4e7] mb-2">
          Select Image
        </label>

        <div className="border-2 border-dashed border-[#35353b] rounded-lg p-6 text-center mb-5 bg-[#1c1c21]">

          <ImagePlus
            className="mx-auto mb-3 text-[#a1a1aa]"
            size={35}
          />

          <input
            ref={postImageInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
            className="w-full text-sm text-[#a1a1aa] file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#27272a] file:text-white hover:file:bg-[#35353b] file:cursor-pointer"
          />

          {image && (
            <p className="text-sm text-green-400 mt-3">
              {image.name}
            </p>
          )}

        </div>

        {/* Caption */}
        <label className="block text-sm font-medium text-[#e4e4e7] mb-2">
          Caption
        </label>

        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Write a caption..."
          rows={4}
          className="w-full bg-[#1c1c21] border border-[#35353b] text-white placeholder:text-[#71717a] rounded-lg p-3 outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] mb-5 resize-none transition"
        />

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-[#8200db] to-[#ad46ff] text-white font-semibold py-3 rounded-lg hover:from-[#1d4ed8] hover:to-[#ad46ff]disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {loading ? "Sharing..." : "Share Post"}
        </button>

      </form>
    </div>
  );
};

export default CreatePost;
