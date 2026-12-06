import { useEffect, useRef, useState } from "react";
import {
    CheckCircle2,
    Heart,
    Minus,
    Plus,
    ShoppingBag,
    Star,
    Trash2,
    Truck,
    ZoomIn,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axiosInstance";
import { useStore } from "../context/useStore";
import { formatMoney } from "../utils/billing";
import { gsap } from "../utils/gsapSetup";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { ProductCard } from "./ProductCard";

export default function ProductDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const {
        user,
        token,
        wishlistIds,
        toggleWishlist,
        addToCart,
        setQuickViewProduct,
        showToast,
    } = useStore();

    const [product, setProduct] = useState(null);
    const [related, setRelated] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [activeImgIndex, setActiveImgIndex] = useState(0);
    const [zoomed, setZoomed] = useState(false);
    const [selectedSize, setSelectedSize] = useState("");
    const [selectedColor, setSelectedColor] = useState("");
    const [qty, setQty] = useState(1);
    const [optionError, setOptionError] = useState("");
    const [pincode, setPincode] = useState("");
    const [deliveryMsg, setDeliveryMsg] = useState("");

    const [reviewRating, setReviewRating] = useState(5);
    const [reviewTitle, setReviewTitle] = useState("");
    const [reviewComment, setReviewComment] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);
    const detailRef = useRef(null);

    useEffect(() => {
        if (loading || !product || !detailRef.current) return undefined;
        const ctx = gsap.context(() => {
            gsap.from(".pdp-anim", {
                y: 24,
                opacity: 0,
                duration: 0.6,
                stagger: 0.09,
                ease: "power3.out",
                clearProps: "transform",
            });
        }, detailRef);
        return () => ctx.revert();
    }, [loading, product]);

    useEffect(() => {
        let active = true;
        api.get(`/products/${id}`)
            .then((res) => {
                if (!active) return;
                const d = res.data?.data;
                setProduct(d?.product || null);
                setRelated(d?.related || []);
                setReviews(d?.reviews || []);
                setSelectedSize(d?.product?.sizes?.[0] || "");
                setSelectedColor(d?.product?.colors?.[0] || "");
                setActiveImgIndex(0);
                setError("");
            })
            .catch((err) => {
                if (active) {
                    setError(
                        err.response?.data?.message || "Product not found"
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [id]);

    const validateSelection = () => {
        if (product?.sizes?.length > 0 && !selectedSize) {
            setOptionError("Please choose a size");
            return false;
        }
        if (product?.colors?.length > 0 && !selectedColor) {
            setOptionError("Please choose a colour");
            return false;
        }
        if (qty < 1 || (product?.stock != null && qty > product.stock)) {
            setOptionError(`Please select 1 to ${product?.stock} units`);
            return false;
        }
        setOptionError("");
        return true;
    };

    const handleAdd = async (goToCheckout = false) => {
        if (!validateSelection()) return;
        await addToCart(product, {
            qty,
            size: selectedSize || "M",
            color: selectedColor || "Obsidian",
            openDrawer: !goToCheckout,
        });
        if (goToCheckout) navigate("/checkout");
    };

    const handleCheckDelivery = (e) => {
        e.preventDefault();
        if (!/^[0-9]{6}$/.test(pincode.trim())) {
            setDeliveryMsg("Enter a valid 6-digit PIN code.");
            return;
        }
        const eta = pincode.startsWith("4")
            ? "Estimated delivery in 1–2 business days"
            : "Estimated delivery in 3–5 business days";
        setDeliveryMsg(`${eta} to ${pincode}.`);
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!token) {
            navigate("/login");
            return;
        }
        try {
            setSubmittingReview(true);
            const res = await api.post(`/products/${id}/reviews`, {
                rating: reviewRating,
                title: reviewTitle,
                comment: reviewComment,
            });
            const saved = res.data?.data;
            setReviews((prev) => [
                saved,
                ...prev.filter((r) => (r.id || r._id) !== (saved.id || saved._id)),
            ]);
            setReviewTitle("");
            setReviewComment("");
            showToast("Review submitted");
        } catch (err) {
            showToast(
                err.response?.data?.message || "Could not submit review",
                "error"
            );
        } finally {
            setSubmittingReview(false);
        }
    };

    const handleDeleteReview = async (reviewId) => {
        try {
            await api.delete(`/reviews/${reviewId}`);
            setReviews((prev) =>
                prev.filter((r) => (r.id || r._id) !== reviewId)
            );
            showToast("Review removed");
        } catch (err) {
            showToast(
                err.response?.data?.message || "Could not delete review",
                "error"
            );
        }
    };

    const gallery =
        product?.images?.length > 0
            ? product.images
            : product?.image
              ? [product.image]
              : [];
    const activeImage = gallery[activeImgIndex] || gallery[0];
    const pid = product?.id || product?._id;
    const isWishlisted = pid ? wishlistIds.has(pid) : false;

    return (
        <div className="min-h-screen text-[#F8F6F2]">
            <Navbar />

            <main
                ref={detailRef}
                className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
            >
                {loading ? (
                    <div className="aura-card h-[520px] animate-pulse rounded-2xl" />
                ) : error || !product ? (
                    <div className="aura-card rounded-2xl p-12 text-center">
                        <p className="text-base font-medium text-rose-400">
                            {error || "Product not found"}
                        </p>
                        <Link
                            to="/shop"
                            className="aura-btn-primary mt-5 inline-block px-5 py-2.5 text-sm"
                        >
                            Back to Shop
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="mb-6 flex items-center gap-2 text-xs text-[#A1A1AA]">
                            <Link to="/" className="hover:text-[#E2B887]">
                                Home
                            </Link>
                            <span>/</span>
                            <Link
                                to={`/shop?category=${encodeURIComponent(product.category)}`}
                                className="hover:text-[#E2B887]"
                            >
                                {product.category}
                            </Link>
                            <span>/</span>
                            <span className="font-medium text-[#F8F6F2]">
                                {product.name}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                            <div className="pdp-anim space-y-4 lg:col-span-7">
                                <div className="aura-card relative aspect-[4/5] overflow-hidden rounded-3xl bg-[#14141A]">
                                    <img
                                        src={activeImage}
                                        alt={product.name}
                                        onClick={() => setZoomed((z) => !z)}
                                        className={`h-full w-full cursor-zoom-in object-cover object-top transition duration-300 ${
                                            zoomed ? "scale-150 cursor-zoom-out" : ""
                                        }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setZoomed((z) => !z)}
                                        className="absolute right-4 bottom-4 flex cursor-pointer items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#0B0B10]/85 px-3.5 py-1.5 text-xs font-semibold text-[#F8F6F2] shadow-xs"
                                    >
                                        <ZoomIn className="h-3.5 w-3.5 text-[#E2B887]" />
                                        {zoomed ? "Reset Zoom" : "Zoom Image"}
                                    </button>
                                </div>

                                {gallery.length > 1 && (
                                    <div className="flex gap-3">
                                        {gallery.map((imgUrl, idx) => (
                                            <button
                                                key={`${imgUrl}-${idx}`}
                                                type="button"
                                                onClick={() =>
                                                    setActiveImgIndex(idx)
                                                }
                                                className={`h-20 w-16 cursor-pointer overflow-hidden rounded-xl border-2 transition ${
                                                    activeImgIndex === idx
                                                        ? "border-[#E2B887] shadow-xs"
                                                        : "border-white/[0.08] opacity-70 hover:opacity-100"
                                                }`}
                                            >
                                                <img
                                                    src={imgUrl}
                                                    alt={`${product.name} ${idx + 1}`}
                                                    className="h-full w-full object-cover"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="pdp-anim lg:col-span-5">
                                <div className="aura-card space-y-5 rounded-3xl p-6 sm:p-8">
                                    <div>
                                        <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
                                            <span className="font-semibold tracking-wide text-[#E2B887]">
                                                {product.brand || "Situn Collation"} •{" "}
                                                SKU {product.sku}
                                            </span>
                                            <span className="flex items-center gap-1 rounded-full bg-white/[0.04] px-2.5 py-0.5 font-semibold text-[#F8F6F2]">
                                                <Star className="h-3.5 w-3.5 fill-[#E2B887] text-[#E2B887]" />
                                                {Number(
                                                    product.ratingAverage || 4.7
                                                ).toFixed(1)}{" "}
                                                ({reviews.length} reviews)
                                            </span>
                                        </div>
                                        <h1 className="font-display mt-2 text-3xl font-semibold text-[#F8F6F2] sm:text-4xl">
                                            {product.name}
                                        </h1>

                                        <div className="mt-3 flex items-baseline gap-3">
                                            <span className="text-2xl font-bold text-[#F8F6F2]">
                                                {formatMoney(product.price)}
                                            </span>
                                            {product.originalPrice >
                                                product.price && (
                                                <span className="text-sm text-[#A1A1AA] line-through">
                                                    {formatMoney(
                                                        product.originalPrice
                                                    )}
                                                </span>
                                            )}
                                            <span className="text-xs text-[#A1A1AA]">
                                                (GST {product.gstRate ?? 12}% •
                                                HSN {product.hsnCode || "6203"})
                                            </span>
                                        </div>
                                    </div>

                                    <p className="text-sm leading-relaxed text-[#A1A1AA]">
                                        {product.description}
                                    </p>

                                    <div className="text-xs font-medium">
                                        {product.stock > 0 ? (
                                            <span className="text-emerald-400">
                                                In stock ({product.stock}{" "}
                                                available)
                                            </span>
                                        ) : (
                                            <span className="text-rose-400">
                                                Currently out of stock
                                            </span>
                                        )}
                                    </div>

                                    {product.sizes?.length > 0 && (
                                        <div>
                                            <p className="mb-2 text-xs font-medium text-[#A1A1AA]">
                                                Select Size
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {product.sizes.map((s) => (
                                                    <button
                                                        key={s}
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedSize(s)
                                                        }
                                                        className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                                                            selectedSize === s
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
                                        <div>
                                            <p className="mb-2 text-xs font-medium text-[#A1A1AA]">
                                                Select Colour
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {product.colors.map((c) => (
                                                    <button
                                                        key={c}
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedColor(c)
                                                        }
                                                        className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                                                            selectedColor === c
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

                                    <div className="flex items-center gap-4">
                                        <span className="text-xs font-medium text-[#A1A1AA]">
                                            Quantity
                                        </span>
                                        <div className="flex items-center gap-3 rounded-lg border border-white/[0.08] px-2.5 py-1">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setQty((q) =>
                                                        Math.max(1, q - 1)
                                                    )
                                                }
                                                className="cursor-pointer p-1"
                                            >
                                                <Minus className="h-3.5 w-3.5" />
                                            </button>
                                            <span className="min-w-5 text-center text-sm font-medium">
                                                {qty}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setQty((q) =>
                                                        Math.min(
                                                            product.stock || 1,
                                                            q + 1
                                                        )
                                                    )
                                                }
                                                className="cursor-pointer p-1"
                                            >
                                                <Plus className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    {optionError && (
                                        <p className="text-xs font-medium text-rose-400">
                                            {optionError}
                                        </p>
                                    )}

                                    <div className="flex flex-col gap-2.5 sm:flex-row">
                                        <button
                                            type="button"
                                            disabled={product.stock <= 0}
                                            onClick={() => handleAdd(false)}
                                            className="aura-btn-primary flex flex-1 cursor-pointer items-center justify-center gap-2 py-3 text-sm disabled:opacity-45"
                                        >
                                            <ShoppingBag className="h-4 w-4" />
                                            Add to Bag
                                        </button>
                                        <button
                                            type="button"
                                            disabled={product.stock <= 0}
                                            onClick={() => handleAdd(true)}
                                            className="aura-btn-accent flex-1 cursor-pointer py-3 text-sm disabled:opacity-45"
                                        >
                                            Buy Now
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Toggle wishlist"
                                            onClick={() =>
                                                toggleWishlist(product)
                                            }
                                            className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] ${
                                                isWishlisted
                                                    ? "text-rose-600"
                                                    : "text-[#F8F6F2]"
                                            }`}
                                        >
                                            <Heart
                                                className="h-4 w-4"
                                                fill={
                                                    isWishlisted
                                                        ? "currentColor"
                                                        : "none"
                                                }
                                            />
                                        </button>
                                    </div>

                                    <form
                                        onSubmit={handleCheckDelivery}
                                        className="border-t border-white/[0.08] pt-4"
                                    >
                                        <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA]">
                                            <Truck className="h-3.5 w-3.5 text-[#F8F6F2]" />
                                            Delivery Estimate
                                        </label>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                maxLength={6}
                                                value={pincode}
                                                onChange={(e) =>
                                                    setPincode(e.target.value)
                                                }
                                                placeholder="Enter 6-digit PIN"
                                                className="aura-input flex-1"
                                            />
                                            <button
                                                type="submit"
                                                className="aura-btn-secondary cursor-pointer px-4 text-xs"
                                            >
                                                Check
                                            </button>
                                        </div>
                                        {deliveryMsg && (
                                            <p className="mt-1.5 text-xs text-[#A1A1AA]">
                                                {deliveryMsg}
                                            </p>
                                        )}
                                    </form>
                                </div>
                            </div>
                        </div>

                        {/* Reviews & Ratings */}
                        <section className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
                            <div className="aura-card rounded-2xl p-6 lg:col-span-5">
                                <h2 className="text-lg font-semibold text-[#F8F6F2]">
                                    Write a Verified Review
                                </h2>
                                <p className="mt-1 text-xs text-[#A1A1AA]">
                                    Only verified buyers who purchased this
                                    piece can submit a review.
                                </p>

                                <form
                                    onSubmit={handleReviewSubmit}
                                    className="mt-4 space-y-3"
                                >
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-[#A1A1AA]">
                                            Rating
                                        </label>
                                        <select
                                            value={reviewRating}
                                            onChange={(e) =>
                                                setReviewRating(
                                                    Number(e.target.value)
                                                )
                                            }
                                            className="aura-input"
                                        >
                                            <option value={5}>
                                                5 ★ — Exceptional
                                            </option>
                                            <option value={4}>
                                                4 ★ — Very Good
                                            </option>
                                            <option value={3}>3 ★ — Good</option>
                                            <option value={2}>2 ★ — Fair</option>
                                            <option value={1}>1 ★ — Poor</option>
                                        </select>
                                    </div>
                                    <input
                                        value={reviewTitle}
                                        onChange={(e) =>
                                            setReviewTitle(e.target.value)
                                        }
                                        placeholder="Headline (optional)"
                                        className="aura-input"
                                    />
                                    <textarea
                                        rows={3}
                                        required
                                        value={reviewComment}
                                        onChange={(e) =>
                                            setReviewComment(e.target.value)
                                        }
                                        placeholder="Share fit, fabric, and craftsmanship notes..."
                                        className="aura-input"
                                    />
                                    <button
                                        type="submit"
                                        disabled={submittingReview}
                                        className="aura-btn-primary w-full cursor-pointer py-2.5 text-sm disabled:opacity-50"
                                    >
                                        {submittingReview
                                            ? "Submitting..."
                                            : "Submit Review"}
                                    </button>
                                </form>
                            </div>

                            <div className="space-y-4 lg:col-span-7">
                                <h2 className="text-lg font-semibold text-[#F8F6F2]">
                                    Customer Reviews ({reviews.length})
                                </h2>

                                {reviews.length === 0 ? (
                                    <div className="aura-card rounded-2xl p-8 text-center text-sm text-[#A1A1AA]">
                                        No verified reviews yet for this piece.
                                    </div>
                                ) : (
                                    reviews.map((r) => {
                                        const rid = r.id || r._id;
                                        const canDelete =
                                            user &&
                                            (r.user?.id === user.id ||
                                                r.user?._id === user.id ||
                                                ["admin", "super_admin"].includes(
                                                    user.role
                                                ));
                                        return (
                                            <div
                                                key={rid}
                                                className="aura-card rounded-xl p-5"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-sm font-semibold text-[#F8F6F2]">
                                                                {r.user?.name ||
                                                                    "Customer"}
                                                            </span>
                                                            {r.verifiedPurchase && (
                                                                <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
                                                                    <CheckCircle2 className="h-3 w-3" />
                                                                    Verified Buyer
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="mt-0.5 text-xs text-[#A1A1AA]">
                                                            {"★".repeat(r.rating)} •{" "}
                                                            {new Date(
                                                                r.createdAt
                                                            ).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    {canDelete && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDeleteReview(
                                                                    rid
                                                                )
                                                            }
                                                            className="cursor-pointer text-[#A1A1AA] hover:text-rose-400"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                </div>
                                                {r.title && (
                                                    <p className="mt-2 text-sm font-medium text-[#F8F6F2]">
                                                        {r.title}
                                                    </p>
                                                )}
                                                <p className="mt-1 text-sm text-[#A1A1AA]">
                                                    {r.comment}
                                                </p>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </section>

                        {related.length > 0 && (
                            <section className="mt-14">
                                <h2 className="mb-6 text-xl font-semibold text-[#F8F6F2]">
                                    Related Pieces
                                </h2>
                                <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
                                    {related.map((item) => {
                                        const rpid = item.id || item._id;
                                        return (
                                            <ProductCard
                                                key={rpid}
                                                product={item}
                                                isWishlisted={wishlistIds.has(
                                                    rpid
                                                )}
                                                onToggleWishlist={
                                                    toggleWishlist
                                                }
                                                onAddToCart={(p) =>
                                                    addToCart(p)
                                                }
                                                onQuickView={
                                                    setQuickViewProduct
                                                }
                                            />
                                        );
                                    })}
                                </div>
                            </section>
                        )}
                    </>
                )}
            </main>

            <Footer />
        </div>
    );
}
