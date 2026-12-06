import { useState } from "react";
import { Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../context/useStore";
import { formatMoney } from "../utils/billing";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export default function CartPage() {
    const navigate = useNavigate();
    const {
        cart,
        products,
        coupon,
        bill,
        updateCartItem,
        removeCartItem,
        clearCart,
        applyCouponCode,
        removeCouponCode,
    } = useStore();

    const [couponInput, setCouponInput] = useState("");
    const [couponMsg, setCouponMsg] = useState("");

    const handleApplyCoupon = async (e) => {
        e.preventDefault();
        if (!couponInput.trim()) return;
        try {
            setCouponMsg("");
            await applyCouponCode(couponInput.trim(), bill.subtotal);
            setCouponInput("");
        } catch (err) {
            setCouponMsg(
                err.response?.data?.message || "Invalid coupon code"
            );
        }
    };

    return (
        <div className="min-h-screen text-[#F8F6F2]">
            <Navbar />

            <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E2B887]">
                            Review Bag
                        </p>
                        <h1 className="font-display mt-1 text-3xl font-semibold sm:text-4xl">
                            Shopping Bag ({bill.itemCount})
                        </h1>
                    </div>
                    {cart.length > 0 && (
                        <button
                            type="button"
                            onClick={clearCart}
                            className="aura-btn-secondary cursor-pointer px-4 py-2 text-xs text-rose-400"
                        >
                            Clear Bag
                        </button>
                    )}
                </div>

                {cart.length === 0 ? (
                    <div className="aura-card flex flex-col items-center rounded-2xl p-14 text-center">
                        <ShoppingBag className="h-10 w-10 text-[#D4D4D0]" />
                        <h2 className="font-display mt-4 text-2xl font-semibold">
                            Your bag is empty
                        </h2>
                        <p className="mt-1 text-sm text-[#A1A1AA]">
                            Browse our Women, Men, Kids, Footwear, and
                            Accessories collections.
                        </p>
                        <Link
                            to="/shop"
                            className="aura-btn-accent mt-6 px-6 py-2.5 text-sm"
                        >
                            Shop Collection
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                        <div className="space-y-4 lg:col-span-8">
                            {cart.map((item) => {
                                const pid = item.id || item.product;
                                const productMeta = products.find(
                                    (p) => (p.id || p._id) === pid
                                );
                                const sizeOptions = productMeta?.sizes || [
                                    "XS",
                                    "S",
                                    "M",
                                    "L",
                                    "XL",
                                ];
                                const colorOptions = productMeta?.colors || [
                                    "Obsidian",
                                    "Ivory",
                                    "Stone",
                                ];

                                return (
                                    <div
                                        key={`${pid}-${item.size}-${item.color}`}
                                        className="aura-card flex flex-col gap-4 rounded-xl p-4 sm:flex-row sm:items-center"
                                    >
                                        <Link
                                            to={`/product/${pid}`}
                                            className="h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-[#14141A]"
                                        >
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="h-full w-full object-cover"
                                            />
                                        </Link>

                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <p className="text-xs text-[#A1A1AA]">
                                                        {item.brand ||
                                                            item.category}
                                                    </p>
                                                    <Link
                                                        to={`/product/${pid}`}
                                                        className="text-sm font-semibold text-[#F8F6F2] hover:underline"
                                                    >
                                                        {item.name}
                                                    </Link>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeCartItem({
                                                            productId: pid,
                                                            size: item.size,
                                                            color: item.color,
                                                        })
                                                    }
                                                    className="cursor-pointer text-[#A1A1AA] hover:text-rose-400"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-3 text-xs">
                                                <select
                                                    aria-label="Size"
                                                    value={item.size}
                                                    onChange={(e) =>
                                                        updateCartItem({
                                                            productId: pid,
                                                            size: item.size,
                                                            color: item.color,
                                                            nextSize:
                                                                e.target.value,
                                                        })
                                                    }
                                                    className="rounded border border-white/[0.08] bg-white/[0.04] px-2 py-1"
                                                >
                                                    {sizeOptions.map((s) => (
                                                        <option key={s} value={s}>
                                                            Size: {s}
                                                        </option>
                                                    ))}
                                                </select>

                                                <select
                                                    aria-label="Colour"
                                                    value={item.color}
                                                    onChange={(e) =>
                                                        updateCartItem({
                                                            productId: pid,
                                                            size: item.size,
                                                            color: item.color,
                                                            nextColor:
                                                                e.target.value,
                                                        })
                                                    }
                                                    className="rounded border border-white/[0.08] bg-white/[0.04] px-2 py-1"
                                                >
                                                    {colorOptions.map((c) => (
                                                        <option key={c} value={c}>
                                                            {c}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="flex items-center justify-between pt-1">
                                                <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] px-2 py-1">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateCartItem({
                                                                productId: pid,
                                                                size: item.size,
                                                                color: item.color,
                                                                qty:
                                                                    item.qty - 1,
                                                            })
                                                        }
                                                        className="cursor-pointer p-0.5"
                                                    >
                                                        <Minus className="h-3.5 w-3.5" />
                                                    </button>
                                                    <span className="min-w-5 text-center text-xs font-semibold">
                                                        {item.qty}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateCartItem({
                                                                productId: pid,
                                                                size: item.size,
                                                                color: item.color,
                                                                qty:
                                                                    item.qty + 1,
                                                            })
                                                        }
                                                        className="cursor-pointer p-0.5"
                                                    >
                                                        <Plus className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>

                                                <div className="text-right">
                                                    <p className="text-sm font-semibold">
                                                        {formatMoney(
                                                            item.price *
                                                                item.qty
                                                        )}
                                                    </p>
                                                    <p className="text-[11px] text-[#A1A1AA]">
                                                        GST {item.gstRate ?? 12}
                                                        %
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <aside className="lg:col-span-4">
                            <div className="aura-card space-y-5 rounded-xl p-6">
                                <h2 className="text-base font-semibold">
                                    Order Summary
                                </h2>

                                <form
                                    onSubmit={handleApplyCoupon}
                                    className="space-y-2"
                                >
                                    <label className="flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA]">
                                        <Tag className="h-3.5 w-3.5" />
                                        Promo Code (try WELCOME10 or AURA300)
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            value={couponInput}
                                            onChange={(e) =>
                                                setCouponInput(
                                                    e.target.value.toUpperCase()
                                                )
                                            }
                                            placeholder="Enter coupon code"
                                            className="aura-input flex-1"
                                        />
                                        <button
                                            type="submit"
                                            className="aura-btn-secondary cursor-pointer px-4 text-xs"
                                        >
                                            Apply
                                        </button>
                                    </div>
                                    {coupon && (
                                        <div className="flex items-center justify-between rounded bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-300">
                                            <span>
                                                Applied: <strong>{coupon.code}</strong>
                                            </span>
                                            <button
                                                type="button"
                                                onClick={removeCouponCode}
                                                className="cursor-pointer underline"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    )}
                                    {couponMsg && (
                                        <p className="text-xs text-rose-400">
                                            {couponMsg}
                                        </p>
                                    )}
                                </form>

                                <div className="space-y-2 border-t border-white/[0.08] pt-4 text-sm text-[#A1A1AA]">
                                    <div className="flex justify-between">
                                        <span>Subtotal</span>
                                        <span className="font-medium text-[#F8F6F2]">
                                            {formatMoney(bill.subtotal)}
                                        </span>
                                    </div>
                                    {bill.discountAmount > 0 && (
                                        <div className="flex justify-between text-emerald-400">
                                            <span>Coupon Discount</span>
                                            <span>
                                                -{formatMoney(bill.discountAmount)}
                                            </span>
                                        </div>
                                    )}
                                    <div className="flex justify-between">
                                        <span>Taxable Amount</span>
                                        <span>
                                            {formatMoney(bill.taxableTotal)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span>CGST</span>
                                        <span>{formatMoney(bill.cgst)}</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span>SGST</span>
                                        <span>{formatMoney(bill.sgst)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Delivery</span>
                                        <span>
                                            {bill.shippingFee === 0
                                                ? "Free"
                                                : formatMoney(bill.shippingFee)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-t border-white/[0.08] pt-3 text-base font-semibold text-[#F8F6F2]">
                                        <span>Total Payable</span>
                                        <span>{formatMoney(bill.grandTotal)}</span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => navigate("/checkout")}
                                    className="aura-btn-primary w-full cursor-pointer py-3 text-sm"
                                >
                                    Proceed to Checkout
                                </button>
                            </div>
                        </aside>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}
