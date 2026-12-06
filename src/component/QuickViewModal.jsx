import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "../context/useStore";
import { formatMoney } from "../utils/billing";

export function QuickViewModal() {
    const { quickViewProduct, setQuickViewProduct, addToCart } = useStore();
    const [selectedSize, setSelectedSize] = useState("");
    const [selectedColor, setSelectedColor] = useState("");

    if (!quickViewProduct) return null;

    const product = quickViewProduct;
    const pid = product.id || product._id;
    const activeSize = selectedSize || product.sizes?.[0] || "M";
    const activeColor = selectedColor || product.colors?.[0] || "Obsidian";

    const close = () => {
        setSelectedSize("");
        setSelectedColor("");
        setQuickViewProduct(null);
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={close}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    onClick={(e) => e.stopPropagation()}
                    className="aura-card relative grid w-full max-w-2xl grid-cols-1 overflow-hidden rounded-xl sm:grid-cols-2"
                >
                    <button
                        type="button"
                        aria-label="Close quick view"
                        onClick={close}
                        className="absolute top-3 right-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] text-[#F8F6F2]"
                    >
                        <X className="h-4 w-4" />
                    </button>

                    <div className="aspect-[4/5] bg-[#14141A]">
                        <img
                            src={product.image || product.images?.[0]}
                            alt={product.name}
                            className="h-full w-full object-cover object-top"
                        />
                    </div>

                    <div className="flex flex-col justify-between p-6">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E2B887]">
                                {product.brand || "Situn Collation"} • {product.category}
                            </p>
                            <h3 className="font-display mt-1 text-2xl font-semibold text-[#F8F6F2]">
                                {product.name}
                            </h3>
                            <p className="mt-2 text-lg font-bold text-[#F8F6F2]">
                                {formatMoney(product.price)}
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                                {product.description}
                            </p>

                            {product.sizes?.length > 0 && (
                                <div className="mt-5">
                                    <p className="mb-2 text-xs font-medium text-[#A1A1AA]">
                                        Size
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {product.sizes.map((s) => (
                                            <button
                                                key={s}
                                                type="button"
                                                onClick={() => setSelectedSize(s)}
                                                className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-medium transition ${
                                                    activeSize === s
                                                        ? "border-[#F8F6F2] aura-gradient-accent text-[#07070A]"
                                                        : "border-white/[0.08] bg-white/[0.04] text-[#F8F6F2]"
                                                }`}
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {product.colors?.length > 0 && (
                                <div className="mt-4">
                                    <p className="mb-2 text-xs font-medium text-[#A1A1AA]">
                                        Colour
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {product.colors.map((c) => (
                                            <button
                                                key={c}
                                                type="button"
                                                onClick={() => setSelectedColor(c)}
                                                className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-medium transition ${
                                                    activeColor === c
                                                        ? "border-[#F8F6F2] aura-gradient-accent text-[#07070A]"
                                                        : "border-white/[0.08] bg-white/[0.04] text-[#F8F6F2]"
                                                }`}
                                            >
                                                {c}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 space-y-2">
                            <button
                                type="button"
                                disabled={product.stock <= 0}
                                onClick={() => {
                                    addToCart(product, {
                                        size: activeSize,
                                        color: activeColor,
                                        openDrawer: true,
                                    });
                                    close();
                                }}
                                className="aura-btn-accent w-full cursor-pointer py-2.5 text-sm disabled:opacity-45"
                            >
                                {product.stock <= 0 ? "Out of stock" : "Add to bag"}
                            </button>
                            <Link
                                to={`/product/${pid}`}
                                onClick={close}
                                className="aura-btn-secondary block w-full py-2.5 text-center text-sm"
                            >
                                View full details
                            </Link>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
