import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axiosInstance";
import { useStore } from "../context/useStore";
import { Navbar } from "./Navbar";

export default function ResetPasswordPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { showToast } = useStore();

    const [token, setToken] = useState(searchParams.get("token") || "");
    const [newPassword, setNewPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setError("");
            setLoading(true);
            await api.post("/auth/reset-password", { token, newPassword });
            showToast("Password reset successfully");
            navigate("/login");
        } catch (err) {
            setError(
                err.response?.data?.message || "Could not reset password"
            );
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
                    <h1 className="text-2xl font-semibold">Reset Password</h1>
                    {error && (
                        <div className="rounded-lg border border-rose-500/30 bg-rose-500/15 px-3.5 py-2 text-xs text-rose-400">
                            {error}
                        </div>
                    )}

                    <input
                        value={token}
                        onChange={(e) => setToken(e.target.value)}
                        placeholder="Reset token"
                        required
                        className="aura-input"
                    />
                    <input
                        type="password"
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="New password (min 6 characters)"
                        required
                        className="aura-input"
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="aura-btn-primary w-full cursor-pointer py-2.5 text-sm disabled:opacity-50"
                    >
                        {loading ? "Updating..." : "Set New Password"}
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
