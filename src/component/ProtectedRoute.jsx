import { Link, Navigate } from "react-router-dom";
import { useStore } from "../context/useStore";

export function ProtectedRoute({ children, requireAdmin = false }) {
    const { token, user, authChecking } = useStore();

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    if (authChecking) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-white/[0.04]">
                <div className="aura-card rounded-lg px-6 py-4 text-sm font-medium text-[#A1A1AA]">
                    Verifying session...
                </div>
            </div>
        );
    }

    if (requireAdmin && !["admin", "super_admin"].includes(user?.role)) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-white/[0.04] px-4">
                <div className="aura-card max-w-md space-y-4 rounded-xl p-8 text-center">
                    <span className="inline-block rounded bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-400">
                        Admin Access Required
                    </span>
                    <h1 className="text-lg font-semibold text-[#F8F6F2]">
                        Signed in as {user?.email || "customer"}
                    </h1>
                    <p className="text-sm text-[#A1A1AA]">
                        This dashboard requires an administrator account. Sign in
                        with an admin email or run{" "}
                        <code className="rounded bg-white/[0.04] px-1.5 py-0.5 text-xs">
                            npm run set-admin -- email
                        </code>{" "}
                        in the backend.
                    </p>
                    <div className="flex justify-center gap-3 pt-2">
                        <Link
                            to="/home"
                            className="aura-btn-secondary px-4 py-2 text-sm"
                        >
                            Back to Store
                        </Link>
                        <Link
                            to="/login"
                            className="aura-btn-primary px-4 py-2 text-sm"
                        >
                            Switch Account
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return children;
}
