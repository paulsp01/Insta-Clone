
import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/auth.context";
import { LockKeyhole, ArrowLeft, Eye, EyeOff } from "lucide-react";

const UpdatePassword = () => {

  const navigate = useNavigate();
  const { updatePassword, loading } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState({
    old: false,
    new: false,
    confirm: false,
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

 
  

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (formData.newPassword !== formData.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    try {
      const res = await updatePassword(formData);

      setMessage(res.message || "Password updated successfully!");

      setFormData({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setTimeout(() => {
        navigate("/login");
      }, 1000);

    } catch (err) {
      setError(
      err.response?.data?.errors?.[0]|| err.response?.data?.message || "Failed to update password."
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-md">

        <Link
          to="/profile"
          className="inline-flex items-center gap-2 text-[#a1a1aa] hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft size={18} />
          Back to Profile
        </Link>

        <div className="bg-[#141417] border border-[#27272a] rounded-2xl p-6 sm:p-8 shadow-2xl">

          <div className="flex items-center gap-3 mb-6">

            <div className="p-3 rounded-xl bg-[#ad46ff]/10 text-[#818cf8]">
              <LockKeyhole size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-semibold text-white">
                Update Password
              </h1>

              <p className="text-sm text-[#a1a1aa] mt-1">
                Keep your account secure.
              </p>
            </div>

          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

          
            <div>
              <label className="block text-sm text-[#d4d4d8] mb-2">
                Current Password
              </label>

              <div className="relative">
                <input
                  type={showPassword.old ? "text" : "password"}
                  name="oldPassword"
                  value={formData.oldPassword}
                  onChange={(e) => setFormData(prev => ({
                   ...prev,
                  oldPassword: e.target.value,
                   }))}
                  placeholder="Enter current password"
                  required
                  autoComplete="current-password"
                  className="w-full bg-[#1c1c21] border border-[#35353b] rounded-xl px-4 py-3 pr-12 text-white placeholder:text-[#71717a] outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition-all"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword({
                    ...showPassword,
                    old: !showPassword.old
                  })}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#71717a] hover:text-white transition-colors"
                >
                  {showPassword.old ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="block text-sm text-[#d4d4d8] mb-2">
                New Password
              </label>

              <div className="relative">
                <input
                  type={showPassword.new ? "text" : "password"}
                  name="newPassword"
                  value={formData.newPassword}
                 onChange={(e) => setFormData(prev => ({
                   ...prev,
                  newPassword: e.target.value,
                   }))}
                  placeholder="Enter new password(min length 8)"
                  required
                  autoComplete="new-password"
                  className="w-full bg-[#1c1c21] border border-[#35353b] rounded-xl px-4 py-3 pr-12 text-white placeholder:text-[#71717a] outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition-all"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword({
                    ...showPassword,
                    new: !showPassword.new
                  })}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#71717a] hover:text-white transition-colors"
                >
                  {showPassword.new ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm text-[#d4d4d8] mb-2">
                Confirm New Password
              </label>

              <div className="relative">
                <input
                  type={showPassword.confirm ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData(prev => ({
                   ...prev,
                  confirmPassword: e.target.value,
                   }))}
                  placeholder="Confirm new password"
                  required
                  autoComplete="new-password"
                  className="w-full bg-[#1c1c21] border border-[#35353b] rounded-xl px-4 py-3 pr-12 text-white placeholder:text-[#71717a] outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition-all"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword({
                    ...showPassword,
                    confirm: !showPassword.confirm
                  })}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#71717a] hover:text-white transition-colors"
                >
                  {showPassword.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <p className="text-sm text-red-400">
                {error}
              </p>
            )}

            {/* Success Message */}
            {message && (
              <p className="text-sm text-green-400">
                {message}
              </p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#8200db] to-[#ad46ff] hover:from-[#1d4ed8] hover:to-[#ad46ff] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl py-3 text-white font-semibold transition-all shadow-lg shadow-blue-950/30"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>

          </form>

        </div>

      </div>

    </div>
  );
};

export default UpdatePassword;
