
import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";

import { AuthContext } from "../context/auth.context.jsx";

const Register = () => {
  const { user, register, loading } = useContext(AuthContext);
  const [error, setError] = useState("");
  const navigation = useNavigate();

  const [userInfo, setUserInfo] = useState({
    fullname: "",
    username: "",
    email: "",
    password: "",
  });

 

  const handleSubmit = async (e) => {
    e.preventDefault();
        setError("");
    try {
      const data = await register(userInfo);
     
      navigation("/login");
    } catch (error) {
       console.log("Full error:", error);
        console.log("Response:", error.response);
        console.log("Response data:", error.response?.data);
        console.log("Message:", error.response?.data?.message);

       setError(
      error.response?.data?.message ||
      "Something went wrong. Please try again."
    );
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center px-4">

      <div className="w-full max-w-[350px]">

        {/* Register Card */}
        <div className="bg-[#141417] border border-[#27272a] px-10 py-8 rounded-xl shadow-2xl">

          <h1
            className="text-center text-4xl font-semibold mb-5 text-white"
            style={{ fontFamily: "cursive" }}
          >
            Instagram
          </h1>

          <p className="text-center text-[#a1a1aa] font-semibold text-base mb-5">
            Sign up to see photos and videos from your friends.
          </p>

          

         
          <form onSubmit={handleSubmit}    className="flex flex-col gap-2">

            <input
              type="email"
              name="email"
              placeholder="Email"
              onChange={(e) =>
                setUserInfo({
                  ...userInfo,
                  email: e.target.value,
                })
              }
              required
              className="w-full bg-[#1c1c21] text-white placeholder:text-[#71717a] border border-[#35353b] rounded-md px-3 py-3 text-xs outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition-all"
            />

            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              onChange={(e) =>
                setUserInfo({
                  ...userInfo,
                  fullname: e.target.value,
                })
              }
              required
              className="w-full bg-[#1c1c21] text-white placeholder:text-[#71717a] border border-[#35353b] rounded-md px-3 py-3 text-xs outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition-all"
            />

            <input
              type="text"
              name="username"
              placeholder="Username"
              onChange={(e) =>
                setUserInfo({
                  ...userInfo,
                  username: e.target.value,
                })
              }
              required
              className="w-full bg-[#1c1c21] text-white placeholder:text-[#71717a] border border-[#35353b] rounded-md px-3 py-3 text-xs outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition-all"
            />

            <input
              type="password"
              name="password"
              placeholder="Password(must contain at least 8 characters)"
              
              onChange={(e) =>
                setUserInfo({
                  ...userInfo,
                  password: e.target.value,
                })
              }
              required
              className="w-full bg-[#1c1c21] text-white placeholder:text-[#71717a] border border-[#35353b] rounded-md px-3 py-3 text-xs outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition-all"
            />

            <p className="text-center text-xs text-[#a1a1aa] leading-5 my-2">
              People who use our service may have uploaded your contact information to Instagram.
              <span className="text-[#60a5fa] cursor-pointer"> Learn More</span>
            </p>

            <p className="text-center text-xs text-[#a1a1aa] leading-5 mb-2">
              By signing up, you agree to our Terms, Privacy Policy and Cookies Policy.
            </p>

            {error && (
  <p className="text-red-400 text-xs text-center">
    {error}
  </p>
)}

            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-[#8200db] to-[#ad46ff] hover:from-[#1d4ed8] hover:to-[#ad46ff]disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-2.5 text-sm transition-all shadow-lg shadow-blue-950/30"
            >
              {loading ? "Signing up..." : "Sign up"}
            </button>

          </form>

        </div>

        {/* Login Link */}
        <div className="bg-[#141417] border border-[#27272a] mt-3 py-5 text-center text-sm rounded-xl text-[#a1a1aa]">
          Have an account?{" "}
          <Link
            to="/login"
            className="text-[#60a5fa] font-semibold hover:text-[#93c5fd] transition-colors"
          >
            Log in
          </Link>
        </div>

        <p className="text-center text-xs text-[#52525b] mt-8">
          © 2026 Instagram Clone
        </p>

      </div>
    </div>
  );
};

export default Register;
