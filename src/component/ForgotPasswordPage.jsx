import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axiosInstance";
import { Navbar } from "./Navbar";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [devToken, setDevToken] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setError("");
            setLoading(true);
            const res = await api.post("/auth/forgot-password", { email });
            setMessage(res.data?.message || "Check your email for reset instructions.");
            setDevToken(res.data?.devResetToken || "");
        } catch (err) {
            setError(err.response?.data?.message || "Request failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen text-[#F8F6F2]">
            <Navbar />
            <div className="flex items-center justify-center px-4 py-16">
                <form
                    onSubmit={handleSubmit}
                    className="aura-card w-full max-w-md space-y-4 rounded-2xl p-8"
                >
                    <h1 className="text-2xl font-semibold">Forgot Password</h1>
                    <p className="text-sm text-[#A1A1AA]">
                        Enter your account email to generate a password reset link.
                    </p>

                    {error && (
                        <div className="rounded-lg border border-rose-500/30 bg-rose-500/15 px-3.5 py-2 text-xs text-rose-400">
                            {error}
                        </div>
                    )}
                    {message && (
                        <div className="space-y-2 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-3 text-xs text-emerald-300">
                            <p>{message}</p>
                            {devToken && (
                                <Link
                                    to={`/reset-password?token=${encodeURIComponent(devToken)}`}
                                    className="inline-block font-semibold underline"
                                >
                                    Open Reset Password Link (Dev Preview)
                                </Link>
                            )}
                        </div>
                    )}

                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="aura-input"
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="aura-btn-primary w-full cursor-pointer py-2.5 text-sm disabled:opacity-50"
                    >
                        {loading ? "Sending..." : "Request Reset Token"}
                    </button>

                    <p className="text-center text-xs text-[#A1A1AA]">
                        <Link to="/login" className="font-medium text-[#F8F6F2] hover:underline">
                            Back to sign in
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
