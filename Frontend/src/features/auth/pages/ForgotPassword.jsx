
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
                error.response?.data?.errors?.[0]|| error.response?.data?.message ||
                "Something went wrong."
            );
        }
    };

    return (
        <div className="min-h-screen bg-[#fafafa] flex items-center justify-center px-4">

            <div className="bg-white border border-gray-300 w-full max-w-[350px] p-8">

                <h1 className="text-center text-3xl font-semibold mb-5"
                    style={{ fontFamily: "cursive" }}>
                    Instagram
                </h1>

                <h2 className="text-center font-semibold text-lg mb-2">
                    Forgot Password?
                </h2>

                <p className="text-center text-xs text-gray-500 mb-6">
                    Enter your email address and we will send you a password reset link.
                </p>

                <form onSubmit={handleSubmit} className="flex flex-col gap-3">

                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="bg-[#fafafa] border border-gray-300 rounded-sm px-3 py-3 text-sm outline-none"
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-[#0095f6] text-white font-semibold rounded-lg py-2 text-sm disabled:opacity-50"
                    >
                        {loading ? "Sending..." : "Send Reset Link"}
                    </button>

                </form>

                {message && (
                    <p className="text-green-600 text-sm text-center mt-4">
                        {message}
                    </p>
                )}

                {error && (
                    <p className="text-red-500 text-sm text-center mt-4">
                        {error}
                    </p>
                )}

                <Link
                    to="/login"
                    className="block text-center text-sm text-[#00376b] mt-6"
                >
                    Back to Login
                </Link>

            </div>

        </div>
    );
};

export default ForgotPassword;
