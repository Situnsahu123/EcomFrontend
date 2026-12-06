import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";
import { useStore } from "../context/useStore";
import { Navbar } from "./Navbar";

export const Login = () => {
    const navigate = useNavigate();
    const { loginUser, showToast } = useStore();

    const [formData, setFormData] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setError("");
            setLoading(true);
            const response = await api.post("/login", formData);
            if (response.data?.token) {
                loginUser(response.data.token, response.data.user || null);
            }
            if (response.data?.success) {
                showToast(`Welcome back, ${response.data.user?.name || ""}`);
                const role = response.data.user?.role;
                navigate(
                    ["admin", "super_admin"].includes(role) ? "/admin" : "/home"
                );
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "Invalid email or password"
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
                    className="aura-card w-full max-w-md space-y-5 rounded-2xl p-8"
                >
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E2B887]">
                            Account Access
                        </p>
                        <h1 className="font-display mt-1 text-3xl font-semibold text-[#F8F6F2]">
                            Sign in to Situn Collation
                        </h1>
                    </div>

                    {error && (
                        <div className="rounded-lg border border-rose-500/30 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-400">
                            {error}
                        </div>
                    )}

                    <div>
                        <label
                            htmlFor="login-email"
                            className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
                        >
                            Email address
                        </label>
                        <input
                            id="login-email"
                            type="email"
                            name="email"
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="aura-input"
                        />
                    </div>

                    <div>
                        <div className="mb-1.5 flex items-center justify-between">
                            <label
                                htmlFor="login-password"
                                className="text-xs font-medium text-[#A1A1AA]"
                            >
                                Password
                            </label>
                            <Link
                                to="/forgot-password"
                                className="text-xs font-medium text-[#F8F6F2] hover:underline"
                            >
                                Forgot password?
                            </Link>
                        </div>
                        <input
                            id="login-password"
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className="aura-input"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="aura-btn-primary w-full cursor-pointer py-2.5 text-sm disabled:opacity-50"
                    >
                        {loading ? "Signing in..." : "Sign in"}
                    </button>

                    <p className="text-center text-xs text-[#A1A1AA]">
                        New to Situn Collation?{" "}
                        <Link
                            to="/signup"
                            className="font-semibold text-[#F8F6F2] hover:underline"
                        >
                            Create an account
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Login;
