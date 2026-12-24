
import React, { useContext, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { AuthContext } from "../context/auth.context";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const { resetPassword, loading } = useContext(AuthContext);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await resetPassword(token, password, confirmPassword);

      alert("Password reset successfully!");

      navigate("/login");
    } catch (error) {
      setError(
         error.response?.data?.errors?.[0]|| err.response?.data?.message||
        "Password reset failed."
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center px-4">

      <div className="bg-[#141417] border border-[#27272a] w-full max-w-[350px] p-8 rounded-xl shadow-2xl">

        <h1
          className="text-center text-3xl font-semibold mb-6 text-white"
          style={{ fontFamily: "cursive" }}
        >
          Instagram
        </h1>

        <h2 className="text-center font-semibold text-lg mb-5 text-white">
          Create New Password
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">

          <input
            type="password"
            placeholder="New Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="bg-[#1c1c21] text-white placeholder:text-[#71717a] border border-[#35353b] rounded-md px-3 py-3 text-sm outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition-all"
          />

          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="bg-[#1c1c21] text-white placeholder:text-[#71717a] border border-[#35353b] rounded-md px-3 py-3 text-sm outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition-all"
          />

          {error && (
            <p className="text-red-400 text-xs">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="bg-gradient-to-r from-[#8200db] to-[#ad46ff] hover:from-[#1d4ed8] hover:to-[#ad46ff] text-white font-semibold rounded-lg py-2.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-950/30"
          >
            {loading ? "Updating..." : "Reset Password"}
          </button>

        </form>

        <Link
          to="/login"
          className="block text-center text-sm text-[#60a5fa] hover:text-[#93c5fd] mt-5 transition-colors"
        >
          Back to Login
        </Link>

      </div>

    </div>
  );
};

export default ResetPassword;
