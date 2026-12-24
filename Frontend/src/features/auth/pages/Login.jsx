
import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/auth.context";

const Login = () => {
  const navigate = useNavigate();

  const [userInfo, setUserInfo] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  const { user, login, loading } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const data = await login(userInfo);
      navigate("/feed");
    } catch (error) {
      setError(
        
         error.response?.data?.errors?.[0]|| err.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center px-4">

      <div className="w-full max-w-[350px]">

        {/* Login Card */}
        <div className="bg-[#141417] border border-[#27272a] px-10 py-10 rounded-xl shadow-2xl">

          <h1
            className="text-center text-4xl font-semibold mb-10 text-white"
            style={{ fontFamily: "cursive" }}
          >
            Instagram
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-2">

            <input
              type="text"
              name="username"
              placeholder="Username"
              value={userInfo.username}
              onChange={(e) =>
                setUserInfo({ ...userInfo, username: e.target.value })
              }
              autoComplete="username"
              className="w-full bg-[#1c1c21] text-white placeholder:text-[#71717a] border border-[#35353b] rounded-md px-3 py-3 text-xs outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition-all"
            />

            <div className="flex items-center justify-center gap-4 my-1">
              <span className="text-xs text-center font-semibold text-[#71717a]">
                OR
              </span>
            </div>

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={userInfo.email}
              onChange={(e) =>
                setUserInfo({ ...userInfo, email: e.target.value })
              }
              autoComplete="email"
              className="w-full bg-[#1c1c21] text-white placeholder:text-[#71717a] border border-[#35353b] rounded-md px-3 py-3 text-xs outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition-all"
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={userInfo.password}
              onChange={(e) =>
                setUserInfo({ ...userInfo, password: e.target.value })
              }
              autoComplete="current-password"
              required
              className="w-full bg-[#1c1c21] text-white placeholder:text-[#71717a] border border-[#35353b] rounded-md px-3 py-3 text-xs outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition-all"
            />

            {error && (
              <p className="text-red-400 text-xs text-center">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-[#8200db] to-[#ad46ff] hover:from-[#1d4ed8] hover:to-[#ad46ff]disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-2.5 mt-2 text-sm transition-all shadow-lg shadow-blue-950/30"
            >
              {loading ? "Logging in..." : "Log in"}
            </button>

          </form>

         
         

          <Link
            to="/forgot-password"
            className="block text-center text-xs text-[#60a5fa] hover:text-[#93c5fd] mt-5 transition-colors"
          >
            Forgot password?
          </Link>

        </div>

        {/* Register Link */}
        <div className="bg-[#141417] border border-[#27272a] mt-3 py-5 text-center text-sm rounded-xl text-[#a1a1aa]">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-[#60a5fa] font-semibold hover:text-[#93c5fd] transition-colors"
          >
            Sign up
          </Link>
        </div>

        <p className="text-center text-xs text-[#52525b] mt-8">
          © 2026 Instagram Clone
        </p>

      </div>
    </div>
  );
};

export default Login;
