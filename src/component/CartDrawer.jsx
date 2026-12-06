import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../context/useStore";
import { formatMoney } from "../utils/billing";

const FREE_SHIPPING_THRESHOLD = 2499;

export function CartDrawer() {
    const navigate = useNavigate();
    const {
        cart,
        bill,
        cartOpen,
        setCartOpen,
        updateCartItem,
        removeCartItem,
        clearCart,
    } = useStore();

    const remainingForFreeShipping = Math.max(
        0,
        FREE_SHIPPING_THRESHOLD - Number(bill.subtotal || 0)
    );
    const shippingProgress = Math.min(
        100,
        Math.round((Number(bill.subtotal || 0) / FREE_SHIPPING_THRESHOLD) * 100)
    );

    return (
        <AnimatePresence>
            {cartOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setCartOpen(false)}
                        className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm print:hidden"
                    />

                    <motion.aside
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", stiffness: 320, damping: 32 }}
                        className="fixed top-0 right-0 z-50 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0B0B10]/92 p-6 text-[#F8F6F2] shadow-2xl backdrop-blur-2xl print:hidden"
                    >
                        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                            <div>
                                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E2B887]">
                                    Shopping Bag
                                </p>
                                <h2 className="font-display text-2xl font-semibold text-[#F8F6F2]">
                                    {bill.itemCount} Item{bill.itemCount === 1 ? "" : "s"}
                                </h2>
                            </div>
                            <div className="flex items-center gap-2">
                                {cart.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={clearCart}
                                        className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-rose-400 transition hover:bg-rose-500/10"
                                    >
                                        Clear
                                    </button>
                                )}
                                <button
                                    type="button"
                                    aria-label="Close cart"
                                    onClick={() => setCartOpen(false)}
                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#F8F6F2] transition hover:border-[#E2B887]/50"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* Free shipping bronze progress bar */}
                        <div className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                            <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="flex items-center gap-1.5 text-[#A1A1AA]">
                                    <Truck className="h-3.5 w-3.5 text-[#E2B887]" />
                                    {remainingForFreeShipping === 0 ? (
                                        <span className="font-medium text-[#E2B887]">
                                            Complimentary express shipping unlocked
                                        </span>
                                    ) : (
                                        <span>
                                            Add{" "}
                                            <strong className="text-[#F8F6F2]">
                                                {formatMoney(remainingForFreeShipping)}
                                            </strong>{" "}
                                            for free express shipping
                                        </span>
                                    )}
                                </span>
                                <span className="text-[11px] font-semibold text-[#E2B887]">
                                    {shippingProgress}%
                                </span>
                            </div>
                            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                                <div
                                    className="aura-gradient-accent h-full rounded-full transition-all duration-300"
                                    style={{ width: `${shippingProgress}%` }}
                                />
                            </div>
                        </div>

                        <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
                            {cart.length === 0 ? (
                                <div className="mt-16 flex flex-col items-center text-center">
                                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#E2B887]">
                                        <ShoppingBag className="h-6 w-6" />
                                    </span>
                                    <p className="mt-4 text-sm font-semibold text-[#F8F6F2]">
                                        Your bag is empty
                                    </p>
                                    <p className="mt-1 text-xs text-[#A1A1AA]">
                                        Explore the collection to add essentials.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCartOpen(false);
                                            navigate("/shop");
                                        }}
                                        className="aura-btn-primary mt-5 cursor-pointer px-5 py-2.5 text-xs"
                                    >
                                        Browse Shop
                                    </button>
                                </div>
                            ) : (
                                cart.map((item) => {
                                    const pid = item.id || item.product;
                                    const key = `${pid}-${item.size}-${item.color}`;
                                    return (
                                        <div
                                            key={key}
                                            className="flex gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 transition hover:border-[#E2B887]/35"
                                        >
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="h-20 w-16 rounded-lg object-cover"
                                            />
                                            <div className="flex flex-1 flex-col justify-between">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <h3 className="text-sm font-medium text-[#F8F6F2]">
                                                            {item.name}
                                                        </h3>
                                                        <p className="text-xs text-[#A1A1AA]">
                                                            {item.size} •{" "}
                                                            {item.color}
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        aria-label="Remove item"
                                                        onClick={() =>
                                                            removeCartItem({
                                                                productId: pid,
                                                                size: item.size,
                                                                color: item.color,
                                                            })
                                                        }
                                                        className="cursor-pointer text-[#A1A1AA] transition hover:text-rose-400"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>

                                                <div className="mt-2 flex items-center justify-between">
                                                    <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-1.5 py-0.5">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                updateCartItem({
                                                                    productId: pid,
                                                                    size: item.size,
                                                                    color: item.color,
                                                                    qty: item.qty - 1,
                                                                })
                                                            }
                                                            className="cursor-pointer p-0.5 text-[#F8F6F2] hover:text-[#E2B887]"
                                                        >
                                                            <Minus className="h-3 w-3" />
                                                        </button>
                                                        <span className="min-w-4 text-center text-xs font-semibold text-[#F8F6F2]">
                                                            {item.qty}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                updateCartItem({
                                                                    productId: pid,
                                                                    size: item.size,
                                                                    color: item.color,
                                                                    qty: item.qty + 1,
                                                                })
                                                            }
                                                            className="cursor-pointer p-0.5 text-[#F8F6F2] hover:text-[#E2B887]"
                                                        >
                                                            <Plus className="h-3 w-3" />
                                                        </button>
                                                    </div>
                                                    <span className="text-sm font-semibold text-[#F8F6F2]">
                                                        {formatMoney(
                                                            item.price * item.qty
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {cart.length > 0 && (
                            <div className="mt-4 space-y-3 border-t border-white/[0.08] pt-4">
                                <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 text-xs text-[#A1A1AA]">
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
                                        <span>Est. GST ({bill.taxType})</span>
                                        <span>{formatMoney(bill.gstAmount)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Delivery</span>
                                        <span>
                                            {bill.shippingFee === 0
                                                ? "Free"
                                                : formatMoney(bill.shippingFee)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-t border-white/[0.08] pt-2 text-sm font-semibold text-[#F8F6F2]">
                                        <span>Estimated Total</span>
                                        <span className="text-[#E2B887]">
                                            {formatMoney(bill.grandTotal)}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCartOpen(false);
                                            navigate("/cart");
                                        }}
                                        className="aura-btn-secondary cursor-pointer py-2.5 text-xs"
                                    >
                                        View Bag
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCartOpen(false);
                                            navigate("/checkout");
                                        }}
                                        className="aura-btn-primary cursor-pointer py-2.5 text-xs"
                                    >
                                        Checkout
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    );
}
