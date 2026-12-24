import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/auth.context";

const ForgotPassword = () => {

    const { forgotPassword, loading } = useContext(AuthContext);

    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        try {
            const res = await forgotPassword(email);

            setMessage(
                res.message || "Password reset link sent to your email."
            );

        } catch (error) {
            setError(
                error.response?.data?.errors?.[0] ||
                error.response?.data?.message ||
                "Something went wrong."
            );
        }
    };

    return (
        <div className="min-h-screen bg-[#1c1c21] flex items-center justify-center px-4">

            <div className="bg-[#26262e] border border-gray-700 w-full max-w-[350px] p-8 rounded-xl shadow-lg">

                {/* Logo */}
                <h1
                    className="text-center text-3xl font-semibold mb-5 text-white"
                    style={{ fontFamily: "cursive" }}
                >
                    Instagram
                </h1>

                {/* Heading */}
                <h2 className="text-center font-semibold text-lg mb-2 text-white">
                    Forgot Password?
                </h2>

                {/* Description */}
                <p className="text-center text-xs text-gray-400 mb-6">
                    Enter your email address and we will send you a password reset link.
                </p>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-3"
                >

                    {/* Email Input */}
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="bg-[#1c1c21] border border-gray-700 text-white placeholder:text-gray-500 rounded-lg px-3 py-3 text-sm outline-none focus:border-[#ad46ff] transition-all duration-300"
                    />

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-gradient-to-r from-[#8200db] to-[#ad46ff] hover:from-[#1d4ed8] hover:to-[#ad46ff] text-white font-semibold rounded-lg py-2.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 cursor-pointer"
                    >
                        {loading ? "Sending..." : "Send Reset Link"}
                    </button>

                </form>

                {/* Success Message */}
                {message && (
                    <p className="text-green-400 text-sm text-center mt-4">
                        {message}
                    </p>
                )}

                {/* Error Message */}
                {error && (
                    <p className="text-red-400 text-sm text-center mt-4">
                        {error}
                    </p>
                )}

                {/* Back to Login */}
                <Link
                    to="/login"
                    className="block text-center text-sm text-[#c084fc] hover:text-[#ad46ff] mt-6 transition-colors duration-300"
                >
                    Back to Login
                </Link>

            </div>

        </div>
    );
};

export default ForgotPassword;