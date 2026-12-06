import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";
import { useStore } from "../context/useStore";
import { Navbar } from "./Navbar";

export function Signup() {
    const navigate = useNavigate();
    const { showToast } = useStore();
    const [user, setUser] = useState({
        name: "",
        phone: "",
        email: "",
        password: "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setUser((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        try {
            setError("");
            setLoading(true);
            await api.post("/user", user);
            showToast("Account created — please sign in");
            navigate("/login");
        } catch (err) {
            setError(
                err.response?.data?.message || "Could not create account"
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
                    onSubmit={handleSignup}
                    className="aura-card w-full max-w-md space-y-4 rounded-2xl p-8"
                >
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E2B887]">
                            New Client
                        </p>
                        <h1 className="font-display mt-1 text-3xl font-semibold text-[#F8F6F2]">
                            Create your account
                        </h1>
                    </div>

                    {error && (
                        <div className="rounded-lg border border-rose-500/30 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-400">
                            {error}
                        </div>
                    )}

                    <div>
                        <label
                            htmlFor="signup-name"
                            className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
                        >
                            Full name
                        </label>
                        <input
                            id="signup-name"
                            name="name"
                            placeholder="Riya Sharma"
                            value={user.name}
                            onChange={handleChange}
                            required
                            className="aura-input"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="signup-phone"
                            className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
                        >
                            Phone number
                        </label>
                        <input
                            id="signup-phone"
                            name="phone"
                            placeholder="9876543210"
                            value={user.phone}
                            onChange={handleChange}
                            className="aura-input"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="signup-email"
                            className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
                        >
                            Email address
                        </label>
                        <input
                            id="signup-email"
                            type="email"
                            name="email"
                            placeholder="you@example.com"
                            value={user.email}
                            onChange={handleChange}
                            required
                            className="aura-input"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="signup-password"
                            className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
                        >
                            Password (min 6 characters)
                        </label>
                        <input
                            id="signup-password"
                            type="password"
                            minLength={6}
                            name="password"
                            placeholder="Create a password"
                            value={user.password}
                            onChange={handleChange}
                            required
                            className="aura-input"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="aura-btn-primary mt-2 w-full cursor-pointer py-2.5 text-sm disabled:opacity-50"
                    >
                        {loading ? "Creating account..." : "Create Account"}
                    </button>

                    <p className="text-center text-xs text-[#A1A1AA]">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-[#F8F6F2] hover:underline"
                        >
                            Sign in
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default Signup;
