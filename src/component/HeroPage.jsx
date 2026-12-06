import { useEffect, useMemo, useRef, useState } from "react";
import {
    ArrowRight,
    Quote,
    RotateCcw,
    ShieldCheck,
    Sparkles,
    Star,
    Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api/axiosInstance";
import { useStore } from "../context/useStore";
import { gsap, ScrollTrigger } from "../utils/gsapSetup";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { ProductCard } from "./ProductCard";

const FEATURED_CATEGORIES = [
    {
        name: "Women",
        subtitle: "Tailored coats & satin layers",
        badge: "Evening Edit",
        image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85",
    },
    {
        name: "Men",
        subtitle: "Structured coats & wool knit",
        badge: "Outerwear",
        image: "https://images.unsplash.com/photo-1507680434567-5739c80be1ac?auto=format&fit=crop&w=900&q=85",
    },
    {
        name: "Kids",
        subtitle: "Combed organic cotton sets",
        badge: "Pure Cotton",
        image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=85",
    },
    {
        name: "Footwear",
        subtitle: "Mono-knit & leather runners",
        badge: "Studio Footwear",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
    },
];

const TRENDING_FILTERS = ["All", "Women", "Men", "Kids", "Footwear", "Accessories"];

const MARQUEE_ITEMS = [
    "AUTUMN / WINTER CAPSULE",
    "SMALL-BATCH TAILORING",
    "OBSIDIAN & CHAMPAGNE EDIT",
    "INSTANT GST INVOICES",
    "EXPRESS DELIVERY ₹2,499+",
    "30-DAY ATELIER RETURNS",
];

const TESTIMONIALS = [
    {
        name: "Ananya Verma",
        city: "Mumbai",
        role: "Creative Director",
        quote: "The wool overcoat drape rivals luxury European houses. GST invoice downloaded cleanly right after Razorpay checkout.",
    },
    {
        name: "Rohan Mehta",
        city: "Bengaluru",
        role: "Product Architect",
        quote: "Minimalist fit, crisp tailoring, and instant stock clarity. My Monochrome Utility Jacket arrived in two days.",
    },
    {
        name: "Kavya Nair",
        city: "Delhi",
        role: "Fashion Stylist",
        quote: "Switching sizes inside the slide-over bag and tracking each shipment milestone makes Situn Collation my go-to store.",
    },
];

function ProductGridSection({
    title,
    subtitle,
    items,
    linkTo,
    loading,
    wishlistIds,
    onToggleWishlist,
    onAddToCart,
    onQuickView,
    filterTabs = null,
    activeFilter = "All",
    onFilterChange = null,
}) {
    return (
        <section className="reveal-section mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E2B887]">
                        {subtitle}
                    </p>
                    <h2 className="font-display mt-1 text-3xl font-semibold tracking-tight text-[#F8F6F2] sm:text-4xl">
                        {title}
                    </h2>
                </div>

                <Link
                    to={linkTo}
                    className="group inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-semibold tracking-wider text-[#F8F6F2] uppercase transition duration-300 hover:border-[#E2B887]/50 hover:text-[#E2B887]"
                >
                    <span>View all</span>
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </Link>
            </div>

            {filterTabs && (
                <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
                    {filterTabs.map((tab) => (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => onFilterChange?.(tab)}
                            className={`shrink-0 cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition duration-300 ${
                                activeFilter === tab
                                    ? "aura-gradient-accent text-[#07070A]"
                                    : "border border-white/10 bg-white/[0.04] text-[#A1A1AA] hover:border-[#E2B887]/40 hover:text-[#F8F6F2]"
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            )}

            {loading ? (
                <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
                    {[1, 2, 3, 4].map((n) => (
                        <div
                            key={n}
                            className="aura-card h-72 animate-pulse rounded-2xl sm:h-96"
                        />
                    ))}
                </div>
            ) : items.length === 0 ? (
                <div className="aura-card rounded-2xl p-8 text-center text-sm text-[#A1A1AA]">
                    No pieces available in {activeFilter} right now.
                </div>
            ) : (
                <div className="product-grid-anim grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
                    {items.map((product) => {
                        const pid = product.id || product._id;
                        return (
                            <ProductCard
                                key={pid}
                                product={product}
                                isWishlisted={wishlistIds.has(pid)}
                                onToggleWishlist={onToggleWishlist}
                                onAddToCart={onAddToCart}
                                onQuickView={onQuickView}
                            />
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default function HeroPage() {
    const {
        products,
        loadingProducts,
        wishlistIds,
        toggleWishlist,
        addToCart,
        setQuickViewProduct,
        showToast,
    } = useStore();

    const [newsletterEmail, setNewsletterEmail] = useState("");
    const [subscribed, setSubscribed] = useState(false);
    const [trendingCategory, setTrendingCategory] = useState("All");
    const pageRef = useRef(null);
    const heroRef = useRef(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

            tl.from(".hero-badge", { y: 16, opacity: 0, duration: 0.5 })
                .from(".hero-title", { y: 28, opacity: 0, duration: 0.7 }, "-=0.3")
                .from(".hero-sub", { y: 18, opacity: 0, duration: 0.55 }, "-=0.4")
                .from(".hero-cta", { y: 16, opacity: 0, duration: 0.5 }, "-=0.35")
                .from(
                    ".hero-trust-item",
                    { y: 12, opacity: 0, stagger: 0.07, duration: 0.45 },
                    "-=0.25"
                )
                .from(
                    ".hero-photo",
                    { scale: 1.08, opacity: 0, duration: 0.9 },
                    0.12
                )
                .from(
                    ".hero-float-card",
                    { y: 20, opacity: 0, duration: 0.6 },
                    "-=0.45"
                );

            gsap.to(".aura-marquee-track", {
                xPercent: -50,
                repeat: -1,
                duration: 24,
                ease: "none",
            });
        }, heroRef);

        return () => ctx.revert();
    }, []);

    useEffect(() => {
        if (loadingProducts) return undefined;

        const ctx = gsap.context(() => {
            gsap.utils.toArray(".reveal-section").forEach((section) => {
                gsap.from(section, {
                    y: 28,
                    opacity: 0,
                    duration: 0.65,
                    ease: "power3.out",
                    clearProps: "transform",
                    scrollTrigger: {
                        trigger: section,
                        start: "top 88%",
                        once: true,
                    },
                });
            });

            gsap.from(".category-card-anim", {
                y: 22,
                opacity: 0,
                duration: 0.6,
                stagger: 0.08,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                    trigger: ".categories-grid-anim",
                    start: "top 88%",
                    once: true,
                },
            });

            ScrollTrigger.refresh();
        }, pageRef);

        return () => ctx.revert();
    }, [loadingProducts, products.length]);

    const curated = useMemo(() => {
        const trendingPool =
            trendingCategory === "All"
                ? products.filter((p) => p.featuredFlags?.trending)
                : products.filter((p) => p.category === trendingCategory);

        const fallbackTrending =
            trendingCategory === "All"
                ? products.slice(0, 4)
                : products
                      .filter((p) => p.category === trendingCategory)
                      .slice(0, 4);

        const newArrivals = products
            .filter((p) => p.featuredFlags?.newArrival)
            .slice(0, 4);
        const bestsellers = products
            .filter((p) => p.featuredFlags?.bestseller)
            .slice(0, 4);
        const recommended = products
            .filter((p) => p.featuredFlags?.recommended)
            .slice(0, 4);

        return {
            trending: (trendingPool.length ? trendingPool : fallbackTrending).slice(0, 4),
            newArrivals: (newArrivals.length ? newArrivals : products).slice(0, 4),
            bestsellers: (bestsellers.length ? bestsellers : products).slice(0, 4),
            recommended: (recommended.length ? recommended : products).slice(0, 4),
        };
    }, [products, trendingCategory]);

    const handleSubscribe = async (e) => {
        e.preventDefault();
        if (!newsletterEmail.trim()) return;
        try {
            await api.post("/newsletter", { email: newsletterEmail });
            setSubscribed(true);
            setNewsletterEmail("");
            showToast("Subscribed to Situn Collation");
        } catch (err) {
            showToast(
                err.response?.data?.message || "Subscription failed",
                "error"
            );
        }
    };

    return (
        <div
            ref={pageRef}
            className="relative min-h-screen overflow-x-hidden text-[#F8F6F2]"
        >
            {/* Background Micro-Grid & Tactile Noise Overlay */}
            <div className="aura-pattern-grid pointer-events-none fixed inset-0 z-0" />
            <div className="aura-noise-overlay pointer-events-none fixed inset-0 z-0" />

            <div className="relative z-10">
                <Navbar />

                <div ref={heroRef}>
                    {/* 1. Mobile-First Editorial Hero Section */}
                    <section className="mx-auto max-w-7xl px-4 pt-5 pb-8 sm:px-6 sm:pt-8 sm:pb-12 lg:px-8">
                        <div className="aura-card relative grid grid-cols-1 overflow-hidden rounded-3xl lg:grid-cols-12">
                            <div className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-[#D4A373]/[0.14] blur-3xl" />
                            <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#6366F1]/[0.08] blur-3xl" />

                            <div className="relative flex flex-col justify-center p-6 sm:p-10 lg:col-span-6 lg:p-12">
                                <span className="hero-badge inline-flex w-fit items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-[#E2B887] uppercase backdrop-blur-md">
                                    <Sparkles className="h-3 w-3" />
                                    Autumn / Winter 2026
                                </span>

                                <h1 className="hero-title font-display mt-4 text-4xl font-semibold tracking-tight text-[#F8F6F2] sm:text-5xl lg:text-6xl lg:leading-[1.04]">
                                    Midnight couture,{" "}
                                    <span className="aura-text-gradient italic">
                                        tailored for luminous nights.
                                    </span>
                                </h1>

                                <p className="hero-sub mt-3.5 line-clamp-2 max-w-md text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
                                    Small-batch wool coats, draped satin layers,
                                    and engineered footwear with verified GST
                                    billing.
                                </p>

                                <div className="hero-cta mt-6 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
                                    <Link
                                        to="/shop"
                                        className="aura-btn-primary inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 text-sm sm:w-auto"
                                    >
                                        <span>Explore Collection</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                    <Link
                                        to="/shop?flag=newArrival"
                                        className="aura-btn-secondary inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 text-sm sm:w-auto"
                                    >
                                        <span>Lookbook</span>
                                    </Link>
                                </div>

                                <div className="mt-7 grid grid-cols-3 gap-2 border-t border-white/[0.08] pt-5 text-[11px] text-[#A1A1AA] sm:gap-4 sm:text-xs">
                                    <div className="hero-trust-item flex items-center gap-1.5 sm:gap-2">
                                        <Truck className="h-3.5 w-3.5 shrink-0 text-[#E2B887]" />
                                        <span className="truncate font-medium text-[#F8F6F2]">
                                            Express Ship
                                        </span>
                                    </div>
                                    <div className="hero-trust-item flex items-center gap-1.5 sm:gap-2">
                                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#E2B887]" />
                                        <span className="truncate font-medium text-[#F8F6F2]">
                                            Authentic Craft
                                        </span>
                                    </div>
                                    <div className="hero-trust-item flex items-center gap-1.5 sm:gap-2">
                                        <RotateCcw className="h-3.5 w-3.5 shrink-0 text-[#E2B887]" />
                                        <span className="truncate font-medium text-[#F8F6F2]">
                                            30-Day Returns
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="relative min-h-[380px] overflow-hidden bg-[#121218] lg:col-span-6 lg:min-h-[540px]">
                                <img
                                    src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=85"
                                    alt="Situn Collation Autumn Winter Editorial"
                                    className="hero-photo h-full w-full object-cover object-top"
                                />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07070A] via-[#07070A]/25 to-transparent" />

                                <Link
                                    to="/shop?flag=trending"
                                    className="hero-float-card aura-card aura-card-hover absolute right-4 bottom-4 left-4 flex items-center justify-between gap-3 rounded-2xl p-4 sm:left-auto sm:max-w-xs"
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-semibold tracking-[0.18em] text-[#E2B887] uppercase">
                                                Featured Look
                                            </span>
                                            <span className="flex items-center gap-0.5 text-[11px] font-semibold text-[#E2B887]">
                                                <Star className="h-3 w-3 fill-[#E2B887]" />
                                                4.9
                                            </span>
                                        </div>
                                        <p className="font-display mt-1 text-lg font-semibold text-[#F8F6F2]">
                                            Situn Signature Capsule
                                        </p>
                                        <p className="text-xs text-[#A1A1AA]">
                                            Shop curated runway pieces →
                                        </p>
                                    </div>
                                </Link>
                            </div>
                        </div>
                    </section>

                    {/* 2. Infinite Marquee Ticker */}
                    <div className="overflow-hidden border-y border-white/[0.08] bg-[#0B0B10]/85 py-3 backdrop-blur-md">
                        <div className="aura-marquee-track flex w-max items-center gap-8 whitespace-nowrap">
                            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
                                (label, idx) => (
                                    <span
                                        key={`${label}-${idx}`}
                                        className="flex items-center gap-6 text-[11px] font-semibold tracking-[0.22em] text-[#A1A1AA] uppercase"
                                    >
                                        <span className="text-[#F8F6F2]">
                                            {label}
                                        </span>
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#E2B887]" />
                                    </span>
                                )
                            )}
                        </div>
                    </div>
                </div>

                {/* 3. Featured Categories (Horizontal Snap on Mobile, 4-Col Desktop) */}
                <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
                    <div className="mb-6 flex items-end justify-between border-b border-white/[0.08] pb-4">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E2B887]">
                                Curated Departments
                            </p>
                            <h2 className="font-display mt-1 text-3xl font-semibold tracking-tight text-[#F8F6F2] sm:text-4xl">
                                Featured Categories
                            </h2>
                        </div>
                    </div>

                    <div className="categories-grid-anim no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:pb-0 lg:grid-cols-4">
                        {FEATURED_CATEGORIES.map((cat) => (
                            <Link
                                key={cat.name}
                                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                                className="aura-card aura-card-hover category-card-anim group relative w-[72vw] max-w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-auto sm:max-w-none"
                            >
                                <div className="relative aspect-[3/4] overflow-hidden bg-[#14141A]">
                                    <img
                                        src={cat.image}
                                        alt={cat.name}
                                        loading="lazy"
                                        className="h-full w-full object-cover object-top transition duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#07070A] via-[#07070A]/45 to-transparent" />

                                    <span className="absolute top-3 left-3 rounded-full border border-white/15 bg-[#0B0B10]/70 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] text-[#E2B887] uppercase backdrop-blur-md">
                                        {cat.badge}
                                    </span>

                                    <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between">
                                        <div>
                                            <h3 className="font-display text-2xl font-semibold tracking-tight text-[#F8F6F2]">
                                                {cat.name}
                                            </h3>
                                            <p className="mt-0.5 text-xs text-[#A1A1AA]">
                                                {cat.subtitle}
                                            </p>
                                        </div>
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#F8F6F2] backdrop-blur-md transition duration-300 group-hover:border-[#E2B887] group-hover:bg-[#E2B887] group-hover:text-[#07070A]">
                                            <ArrowRight className="h-4 w-4" />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* 4. Trending Now with Interactive Category Pills */}
                <ProductGridSection
                    title="Trending Now"
                    subtitle="Most Viewed Pieces"
                    items={curated.trending}
                    linkTo="/shop?flag=trending"
                    loading={loadingProducts}
                    wishlistIds={wishlistIds}
                    onToggleWishlist={toggleWishlist}
                    onAddToCart={(p) => addToCart(p)}
                    onQuickView={setQuickViewProduct}
                    filterTabs={TRENDING_FILTERS}
                    activeFilter={trendingCategory}
                    onFilterChange={setTrendingCategory}
                />

                {/* 5. New Arrivals */}
                <ProductGridSection
                    title="New Arrivals"
                    subtitle="Fresh Studio Drops"
                    items={curated.newArrivals}
                    linkTo="/shop?flag=newArrival"
                    loading={loadingProducts}
                    wishlistIds={wishlistIds}
                    onToggleWishlist={toggleWishlist}
                    onAddToCart={(p) => addToCart(p)}
                    onQuickView={setQuickViewProduct}
                />

                {/* 6. Promotional Banner */}
                <section className="reveal-section mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
                    <div className="aura-card aura-card-hover aura-gradient-dark relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl p-7 sm:flex-row sm:items-center sm:p-12">
                        <div className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-[#D4A373]/[0.16] blur-3xl" />
                        <div className="pointer-events-none absolute -bottom-24 left-8 h-56 w-56 rounded-full bg-[#6366F1]/[0.1] blur-3xl" />

                        <div className="relative">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E2B887]">
                                Seasonal Privilege
                            </p>
                            <h2 className="font-display mt-2 text-3xl font-semibold text-[#F8F6F2] sm:text-4xl">
                                Save 10% on orders above ₹1,499
                            </h2>
                            <p className="mt-2.5 text-sm text-[#A1A1AA]">
                                Apply code{" "}
                                <span className="rounded-md border border-[#E2B887]/35 bg-[#E2B887]/10 px-2.5 py-0.5 font-mono font-semibold text-[#E2B887]">
                                    WELCOME10
                                </span>{" "}
                                or{" "}
                                <span className="rounded-md border border-[#E2B887]/35 bg-[#E2B887]/10 px-2.5 py-0.5 font-mono font-semibold text-[#E2B887]">
                                    AURA300
                                </span>{" "}
                                inside your bag or at checkout.
                            </p>
                        </div>
                        <Link
                            to="/shop"
                            className="aura-btn-primary relative w-full shrink-0 px-7 py-3.5 text-center text-sm sm:w-auto"
                        >
                            Explore Offers
                        </Link>
                    </div>
                </section>

                {/* 7. Best Sellers */}
                <ProductGridSection
                    title="Best Sellers"
                    subtitle="Client Favorites"
                    items={curated.bestsellers}
                    linkTo="/shop?sort=popularity"
                    loading={loadingProducts}
                    wishlistIds={wishlistIds}
                    onToggleWishlist={toggleWishlist}
                    onAddToCart={(p) => addToCart(p)}
                    onQuickView={setQuickViewProduct}
                />

                {/* 8. Recommended */}
                <ProductGridSection
                    title="Recommended For You"
                    subtitle="Editorial Picks"
                    items={curated.recommended}
                    linkTo="/shop?sort=rating"
                    loading={loadingProducts}
                    wishlistIds={wishlistIds}
                    onToggleWishlist={toggleWishlist}
                    onAddToCart={(p) => addToCart(p)}
                    onQuickView={setQuickViewProduct}
                />

                {/* 9. Customer Testimonials */}
                <section className="reveal-section mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
                    <div className="mb-6 border-b border-white/[0.08] pb-4">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E2B887]">
                            Verified Clients
                        </p>
                        <h2 className="font-display mt-1 text-3xl font-semibold tracking-tight text-[#F8F6F2] sm:text-4xl">
                            Client Notes
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                        {TESTIMONIALS.map((t) => (
                            <div
                                key={t.name}
                                className="aura-card aura-card-hover flex flex-col justify-between rounded-2xl p-6"
                            >
                                <div>
                                    <div className="mb-4 flex items-center justify-between">
                                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2B887]/30 bg-[#E2B887]/10 text-[#E2B887]">
                                            <Quote className="h-4 w-4" />
                                        </span>
                                        <div className="flex items-center gap-0.5">
                                            {[1, 2, 3, 4, 5].map((s) => (
                                                <Star
                                                    key={s}
                                                    className="h-3.5 w-3.5 fill-[#E2B887] text-[#E2B887]"
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    <p className="text-sm leading-relaxed text-[#F8F6F2]/90">
                                        &ldquo;{t.quote}&rdquo;
                                    </p>
                                </div>
                                <div className="mt-6 border-t border-white/[0.08] pt-4 text-xs">
                                    <p className="font-semibold text-[#F8F6F2]">
                                        {t.name}
                                    </p>
                                    <p className="text-[#A1A1AA]">
                                        {t.role} • {t.city}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 10. Newsletter Dispatch */}
                <section className="reveal-section mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
                    <div className="aura-card flex flex-col items-start justify-between gap-6 rounded-3xl p-7 sm:flex-row sm:items-center sm:p-10">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E2B887]">
                                Private Invitations
                            </p>
                            <h2 className="font-display mt-1 text-2xl font-semibold text-[#F8F6F2] sm:text-3xl">
                                Join the Situn Collation Dispatch
                            </h2>
                            <p className="mt-1.5 text-sm text-[#A1A1AA]">
                                Early access to capsule drops, restocks, and
                                private client privileges.
                            </p>
                        </div>
                        <form
                            onSubmit={handleSubscribe}
                            className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row"
                        >
                            <input
                                type="email"
                                required
                                value={newsletterEmail}
                                onChange={(e) =>
                                    setNewsletterEmail(e.target.value)
                                }
                                placeholder="Enter your email"
                                className="aura-input flex-1"
                            />
                            <button
                                type="submit"
                                className="aura-btn-primary shrink-0 cursor-pointer px-6 py-2.5 text-sm"
                            >
                                {subscribed ? "Subscribed" : "Subscribe"}
                            </button>
                        </form>
                    </div>
                </section>

                <Footer />
            </div>
        </div>
    );
}
