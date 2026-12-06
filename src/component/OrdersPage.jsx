import { useEffect, useRef, useState } from "react";
import { Download, Package, RotateCcw, Sparkles, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api/axiosInstance";
import { useStore } from "../context/useStore";
import { formatMoney } from "../utils/billing";
import { gsap } from "../utils/gsapSetup";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

const TRACK_STEPS = [
    "Pending",
    "Confirmed",
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered",
];

const STATUS_STYLE = {
    Pending: "border-amber-500/30 bg-amber-500/15 text-amber-300",
    Confirmed: "border-sky-500/30 bg-sky-500/15 text-sky-300",
    Processing: "border-indigo-500/30 bg-indigo-500/15 text-indigo-300",
    Shipped: "border-purple-500/30 bg-purple-500/15 text-purple-300",
    "Out for Delivery": "border-teal-500/30 bg-teal-500/15 text-teal-300",
    Delivered: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
    "Return Requested": "border-orange-500/30 bg-orange-500/15 text-orange-300",
    Cancelled: "border-rose-500/30 bg-rose-500/15 text-rose-400",
    Refunded: "border-rose-500/30 bg-rose-500/15 text-rose-400",
};

export default function OrdersPage() {
    const { orders, fetchMyOrders, showToast } = useStore();
    const [loading, setLoading] = useState(true);
    const listRef = useRef(null);

    useEffect(() => {
        fetchMyOrders()
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [fetchMyOrders]);

    useEffect(() => {
        if (loading || !orders.length) return undefined;
        const ctx = gsap.context(() => {
            gsap.from(".order-card-anim", {
                y: 26,
                opacity: 0,
                duration: 0.6,
                stagger: 0.1,
                ease: "power3.out",
                clearProps: "transform",
            });
        }, listRef);
        return () => ctx.revert();
    }, [loading, orders.length]);

    const handleDownloadInvoice = async (order) => {
        try {
            const res = await api.get(
                `/orders/${order.id || order._id}/invoice.pdf`,
                { responseType: "blob" }
            );
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `${order.invoiceNumber}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch {
            showToast("Could not download PDF invoice", "error");
        }
    };

    const handleCancel = async (orderId) => {
        try {
            await api.patch(`/orders/${orderId}/cancel`, {
                reason: "Cancelled by customer",
            });
            await fetchMyOrders();
            showToast("Order cancelled");
        } catch (err) {
            showToast(
                err.response?.data?.message || "Cannot cancel this order",
                "error"
            );
        }
    };

    const handleReturn = async (orderId) => {
        try {
            await api.post(`/orders/${orderId}/return`, {
                reason: "Requested return from Orders page",
            });
            await fetchMyOrders();
            showToast("Return request submitted");
        } catch (err) {
            showToast(
                err.response?.data?.message || "Cannot request return",
                "error"
            );
        }
    };

    return (
        <div className="min-h-screen text-[#F8F6F2]">
            <Navbar />

            <main
                ref={listRef}
                className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8"
            >
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
                    <div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#E2B887]">
                            <Sparkles className="h-3.5 w-3.5 text-[#E2B887]" />
                            Order Tracking &amp; Bills
                        </span>
                        <h1 className="font-display mt-1 text-3xl font-semibold text-[#F8F6F2] sm:text-4xl">
                            Your Orders ({orders.length})
                        </h1>
                    </div>
                    <Link
                        to="/shop"
                        className="aura-btn-accent px-5 py-2.5 text-sm"
                    >
                        Shop More
                    </Link>
                </div>

                {loading ? (
                    <div className="aura-card h-52 animate-pulse rounded-2xl" />
                ) : orders.length === 0 ? (
                    <div className="aura-card flex flex-col items-center rounded-3xl p-14 text-center">
                        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E2B887]/10 text-[#E2B887]">
                            <Package className="h-8 w-8" />
                        </span>
                        <h2 className="font-display mt-4 text-2xl font-semibold text-[#F8F6F2]">
                            No orders placed yet
                        </h2>
                        <p className="mt-1 text-sm text-[#A1A1AA]">
                            Discover small-batch pieces and track verified GST
                            invoices right here.
                        </p>
                        <Link
                            to="/shop"
                            className="aura-btn-accent mt-6 px-6 py-2.5 text-sm"
                        >
                            Explore Collection
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => {
                            const oid = order.id || order._id;
                            const stepIndex = TRACK_STEPS.indexOf(order.status);
                            const progressPct =
                                stepIndex >= 0
                                    ? Math.round(
                                          ((stepIndex + 1) / TRACK_STEPS.length) *
                                              100
                                      )
                                    : 0;
                            const canCancel = [
                                "Pending",
                                "Confirmed",
                                "Processing",
                            ].includes(order.status);
                            const canReturn = order.status === "Delivered";
                            const badgeCls =
                                STATUS_STYLE[order.status] ||
                                "border-white/[0.08] bg-white/[0.04] text-[#F8F6F2]";

                            return (
                                <article
                                    key={oid}
                                    className="aura-card order-card-anim space-y-5 rounded-2xl p-6 transition hover:border-[#E2B887]/80"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-base font-bold text-[#F8F6F2]">
                                                    {order.orderNumber}
                                                </span>
                                                <span
                                                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeCls}`}
                                                >
                                                    {order.status}
                                                </span>
                                                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                                                    Payment:{" "}
                                                    {order.paymentStatus}
                                                </span>
                                            </div>
                                            <p className="mt-1.5 text-xs text-[#A1A1AA]">
                                                Invoice{" "}
                                                <span className="font-mono font-medium text-[#F8F6F2]">
                                                    {order.invoiceNumber}
                                                </span>{" "}
                                                •{" "}
                                                {new Date(
                                                    order.createdAt
                                                ).toLocaleString()}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDownloadInvoice(order)
                                                }
                                                className="aura-btn-accent inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs"
                                            >
                                                <Download className="h-3.5 w-3.5" />
                                                GST Invoice PDF
                                            </button>
                                            {canCancel && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleCancel(oid)
                                                    }
                                                    className="aura-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 text-xs text-rose-400 hover:border-rose-300 hover:bg-rose-500/15"
                                                >
                                                    <XCircle className="h-3.5 w-3.5" />
                                                    Cancel
                                                </button>
                                            )}
                                            {canReturn && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleReturn(oid)
                                                    }
                                                    className="aura-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 text-xs"
                                                >
                                                    <RotateCcw className="h-3.5 w-3.5" />
                                                    Request Return
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {stepIndex >= 0 && (
                                        <div className="space-y-2.5">
                                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                                                <div
                                                    className="aura-gradient-accent h-full rounded-full transition-all duration-500"
                                                    style={{
                                                        width: `${progressPct}%`,
                                                    }}
                                                />
                                            </div>
                                            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                                                {TRACK_STEPS.map((s, idx) => (
                                                    <div
                                                        key={s}
                                                        className={`rounded-lg border px-2 py-1.5 text-center text-[11px] font-semibold transition ${
                                                            idx <= stepIndex
                                                                ? "border-[#E2B887] aura-gradient-accent text-[#07070A]"
                                                                : "border-white/[0.08] bg-white/[0.04] text-[#A1A1AA]"
                                                        }`}
                                                    >
                                                        {s}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="divide-y divide-white/[0.08]">
                                        {order.items.map((item, idx) => (
                                            <div
                                                key={`${item.name}-${idx}`}
                                                className="flex items-center justify-between py-3 text-sm"
                                            >
                                                <div className="flex items-center gap-3.5">
                                                    {item.image && (
                                                        <img
                                                            src={item.image}
                                                            alt={item.name}
                                                            className="h-13 w-11 rounded-lg border border-white/[0.08] object-cover"
                                                        />
                                                    )}
                                                    <div>
                                                        <p className="font-semibold text-[#F8F6F2]">
                                                            {item.name}
                                                        </p>
                                                        <p className="text-xs text-[#A1A1AA]">
                                                            {item.size} •{" "}
                                                            {item.color} • Qty{" "}
                                                            {item.qty}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="font-semibold text-[#F8F6F2]">
                                                    {formatMoney(item.lineTotal)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.04] px-4 py-3 text-xs text-[#A1A1AA]">
                                        <span>
                                            GST ({order.taxType}):{" "}
                                            <strong className="text-[#F8F6F2]">
                                                {formatMoney(order.gstAmount)}
                                            </strong>{" "}
                                            • Shipping:{" "}
                                            <strong className="text-[#F8F6F2]">
                                                {order.shippingFee === 0
                                                    ? "Free"
                                                    : formatMoney(
                                                          order.shippingFee
                                                      )}
                                            </strong>
                                        </span>
                                        <span className="text-base font-bold text-[#E2B887]">
                                            Total:{" "}
                                            {formatMoney(order.grandTotal)}
                                        </span>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}
