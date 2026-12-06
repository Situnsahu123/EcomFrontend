import { useEffect, useMemo, useRef } from "react";
import { ArrowRight, Package, Shield, ShoppingBag, Sparkles, User } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "../context/useStore";
import { formatMoney } from "../utils/billing";
import { gsap, ScrollTrigger } from "../utils/gsapSetup";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { ProductCard } from "./ProductCard";

const DEPARTMENTS = ["Men", "Women", "Kids", "Footwear", "Accessories"];

export function Home() {
    const {
        user,
        products,
        bill,
        loadingProducts,
        wishlistIds,
        toggleWishlist,
        addToCart,
        setQuickViewProduct,
        setCartOpen,
    } = useStore();

    const mainRef = useRef(null);
    const isAdmin = ["admin", "super_admin"].includes(user?.role);

    const grouped = useMemo(() => {
        return DEPARTMENTS.map((cat) => ({
            category: cat,
            items: products.filter((p) => p.category === cat).slice(0, 4),
        })).filter((g) => g.items.length > 0);
    }, [products]);

    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from(".home-welcome-banner", {
                y: 24,
                opacity: 0,
                duration: 0.7,
                ease: "power3.out",
                clearProps: "transform",
            });
        }, mainRef);
        return () => ctx.revert();
    }, []);

    useEffect(() => {
        if (loadingProducts || !grouped.length) return undefined;
        const ctx = gsap.context(() => {
            gsap.utils.toArray(".home-dept-section").forEach((sec) => {
                const cards = sec.querySelectorAll(".aura-product-card");
                if (!cards.length) return;
                gsap.from(cards, {
                    y: 28,
                    opacity: 0,
                    duration: 0.6,
                    stagger: 0.08,
                    ease: "power3.out",
                    clearProps: "transform",
                    scrollTrigger: {
                        trigger: sec,
                        start: "top 86%",
                        once: true,
                    },
                });
            });
            ScrollTrigger.refresh();
        }, mainRef);
        return () => ctx.revert();
    }, [loadingProducts, grouped.length]);

    return (
        <div className="min-h-screen text-[#F8F6F2]">
            <Navbar />

            <main
                ref={mainRef}
                className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8"
            >
                <section className="home-welcome-banner aura-gradient-dark relative flex flex-col justify-between gap-6 overflow-hidden rounded-3xl border border-[#2E2438] p-7 text-[#FAF6F0] shadow-xl sm:flex-row sm:items-center sm:p-10">
                    <div className="pointer-events-none absolute -top-20 right-0 h-56 w-56 rounded-full bg-[#E2B887]/30 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 left-8 h-52 w-52 rounded-full bg-[#E2B887]/20 blur-3xl" />

                    <div className="relative">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B887]/40 bg-[#E2B887]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E2B887]">
                            <Sparkles className="h-3 w-3" />
                            Member Storefront
                        </span>
                        <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                            Welcome back, {user?.name || "Guest"}
                        </h1>
                        <p className="mt-1.5 text-sm text-[#D5CDDC]">
                            {bill.itemCount} item(s) in bag • Current GST total{" "}
                            <span className="font-semibold text-[#E2B887]">
                                {formatMoney(bill.grandTotal)}
                            </span>
                        </p>
                    </div>

                    <div className="relative flex flex-wrap gap-2.5">
                        <Link
                            to="/shop"
                            className="aura-btn-accent inline-flex items-center gap-2 px-5 py-2.5 text-sm"
                        >
                            <span>Full Catalog</span>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                            to="/orders"
                            className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-xs transition hover:bg-white/20"
                        >
                            <Package className="h-4 w-4 text-[#E2B887]" />
                            <span>Orders &amp; Bills</span>
                        </Link>
                        <Link
                            to="/profile"
                            className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-xs transition hover:bg-white/20"
                        >
                            <User className="h-4 w-4 text-[#E2B887]" />
                            <span>Profile</span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => setCartOpen(true)}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-xs transition hover:bg-white/20"
                        >
                            <ShoppingBag className="h-4 w-4 text-[#E2B887]" />
                            <span>Bag ({bill.itemCount})</span>
                        </button>
                        {isAdmin && (
                            <Link
                                to="/admin"
                                className="inline-flex items-center gap-2 rounded-lg border border-[#E2B887]/50 aura-gradient-accent px-4 py-2.5 text-sm font-semibold text-[#07070A] transition hover:bg-[#e3b576]"
                            >
                                <Shield className="h-4 w-4" />
                                <span>Admin Console</span>
                            </Link>
                        )}
                    </div>
                </section>

                {loadingProducts ? (
                    <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
                        {[1, 2, 3, 4].map((n) => (
                            <div
                                key={n}
                                className="aura-card h-96 animate-pulse rounded-2xl"
                            />
                        ))}
                    </div>
                ) : (
                    grouped.map((group) => (
                        <section
                            key={group.category}
                            className="home-dept-section space-y-5"
                        >
                            <div className="flex items-end justify-between border-b border-white/[0.08] pb-3">
                                <h2 className="font-display text-3xl font-semibold text-[#F8F6F2]">
                                    {group.category}
                                </h2>
                                <Link
                                    to={`/shop?category=${encodeURIComponent(group.category)}`}
                                    className="text-sm font-semibold text-[#E2B887] transition hover:underline"
                                >
                                    View all {group.category} →
                                </Link>
                            </div>
                            <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
                                {group.items.map((product) => {
                                    const pid = product.id || product._id;
                                    return (
                                        <ProductCard
                                            key={pid}
                                            product={product}
                                            isWishlisted={wishlistIds.has(pid)}
                                            onToggleWishlist={toggleWishlist}
                                            onAddToCart={(p) => addToCart(p)}
                                            onQuickView={setQuickViewProduct}
                                        />
                                    );
                                })}
                            </div>
                        </section>
                    ))
                )}
            </main>

            <Footer />
        </div>
    );
}

export default Home;
