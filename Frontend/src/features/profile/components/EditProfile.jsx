
import React, { useEffect, useState, useRef, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Camera } from "lucide-react";

import api from "../../api.js";
import { AuthContext } from "../../auth/context/auth.context.jsx";

const EditProfile = () => {
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullname: "",
    username: "",
    bio: "",
    profileImage: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState("");

  const fileInputRef = useRef(null);

  const getProfile = async () => {
    try {
      setLoading(true);

      const res = await api.get("/user/me");
      const user = res.data.data.user;

      setFormData({
        fullname: user.fullname || "",
        username: user.username || "",
        bio: user.bio || "",
        profileImage: user.profileImage || "",
      });
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to fetch profile"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const data = new FormData();

      data.append("fullname", formData.fullname);
      data.append("username", formData.username);
      data.append("bio", formData.bio);

      if (selectedImage) {
        data.append("profileImage", selectedImage);
      }

      const res = await api.patch("/user/update-profile", data);

      const updatedUser = res.data.data.user;

      setUser(updatedUser);

      setFormData({
        fullname: updatedUser.fullname || "",
        username: updatedUser.username || "",
        bio: updatedUser.bio || "",
        profileImage: updatedUser.profileImage || "",
      });

      setSelectedImage(null);
      setPreview("");

      setSuccess("Profile updated successfully!");

      setTimeout(() => {
        navigate("/profile");
      }, 1000);

    } catch (error) {
      setError(
        error.response?.data?.message || "Profile update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center text-[#a1a1aa]">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-white px-4 py-10">

      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">

          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg hover:bg-[#1c1c21] transition"
          >
            <ArrowLeft size={22} className="text-[#e4e4e7]" />
          </button>

          <h1 className="text-2xl font-bold text-white">
            Edit Profile
          </h1>

        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#141417] border border-[#27272a] rounded-2xl p-6 sm:p-8 space-y-6"
        >

          {/* Profile Image */}
          <div className="flex flex-col items-center gap-4">

            <img
              src={preview || formData.profileImage || "/default-avatar.png"}
              alt="Profile"
              className="w-28 h-28 rounded-full object-cover border-2 border-[#6366f1]"
            />

            <div
              onClick={() => fileInputRef.current.click()}
              className="flex items-center gap-2 text-[#60a5fa] cursor-pointer hover:text-[#93c5fd] transition"
            >
              <Camera size={18} />

              <span className="text-sm font-medium">
                Change Profile Picture
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files[0];

                if (file) {
                  setSelectedImage(file);
                  setPreview(URL.createObjectURL(file));
                }
              }}
            />

          </div>

          {/* Full Name */}
          <div>
            <label className="block text-sm mb-2 text-[#a1a1aa]">
              Full Name
            </label>

            <input
              type="text"
              name="fullname"
              value={formData.fullname}
              onChange={handleChange}
              placeholder="Enter your full name"
              className="w-full bg-[#1c1c21] border border-[#35353b] text-white placeholder:text-[#71717a] rounded-lg px-4 py-3 outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition"
            />
          </div>

          {/* Username */}
          <div>
            <label className="block text-sm mb-2 text-[#a1a1aa]">
              Username
            </label>

            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter username"
              className="w-full bg-[#1c1c21] border border-[#35353b] text-white placeholder:text-[#71717a] rounded-lg px-4 py-3 outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition"
            />
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm mb-2 text-[#a1a1aa]">
              Bio
            </label>

            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows="4"
              maxLength="150"
              placeholder="Write something about yourself..."
              className="w-full bg-[#1c1c21] border border-[#35353b] text-white placeholder:text-[#71717a] rounded-lg px-4 py-3 outline-none resize-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition"
            />

            <p className="text-xs text-[#71717a] text-right mt-1">
              {formData.bio.length}/150
            </p>
          </div>

          {/* Messages */}
          {error && (
            <p className="text-red-400 text-sm">{error}</p>
          )}

          {success && (
            <p className="text-green-400 text-sm">{success}</p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-[#8200db] to-[#ad46ff] hover:from-[#1d4ed8] hover:to-[#ad46ff]disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>

        </form>
      </div>
    </div>
  );
};

export default EditProfile;
