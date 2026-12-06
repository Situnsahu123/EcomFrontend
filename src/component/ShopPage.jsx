import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal, Sparkles, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axiosInstance";
import { useStore } from "../context/useStore";
import { gsap } from "../utils/gsapSetup";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { ProductCard } from "./ProductCard";

const CATEGORIES = ["All", "Women", "Men", "Kids", "Footwear", "Accessories"];
const SIZES = ["XS", "S", "M", "L", "XL", "UK 7", "UK 8", "UK 9", "UK 10"];
const COLORS = ["Obsidian", "Ivory", "Stone", "Camel", "Charcoal", "Crimson"];

const COLOR_DOT = {
    Obsidian: "bg-[#0B0B10] border border-white/25",
    Ivory: "bg-white/[0.04] border border-white/25",
    Stone: "bg-[#A8A29E]",
    Camel: "bg-[#C28D59]",
    Charcoal: "bg-[#44403C]",
    Crimson: "bg-[#B91C1C]",
};

export default function ShopPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const { wishlistIds, toggleWishlist, addToCart, setQuickViewProduct } =
        useStore();

    const category = searchParams.get("category") || "All";
    const brand = searchParams.get("brand") || "All";
    const size = searchParams.get("size") || "";
    const color = searchParams.get("color") || "";
    const minPrice = searchParams.get("minPrice") || "";
    const maxPrice = searchParams.get("maxPrice") || "";
    const minRating = searchParams.get("minRating") || "";
    const flag = searchParams.get("flag") || "";
    const sort = searchParams.get("sort") || "newest";
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const urlSearch = searchParams.get("search") || "";

    const [searchInput, setSearchInput] = useState(urlSearch);
    const [items, setItems] = useState([]);
    const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1, brands: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filtersOpen, setFiltersOpen] = useState(false);
    const gridRef = useRef(null);

    const updateParam = (key, value) => {
        const next = new URLSearchParams(searchParams);
        if (!value || value === "All") {
            next.delete(key);
        } else {
            next.set(key, String(value));
        }
        if (key !== "page") {
            next.delete("page");
        }
        setLoading(true);
        setSearchParams(next);
    };

    useEffect(() => {
        if (searchInput === urlSearch) return;
        const t = setTimeout(() => {
            const next = new URLSearchParams(searchParams);
            if (searchInput.trim()) next.set("search", searchInput.trim());
            else next.delete("search");
            next.delete("page");
            setLoading(true);
            setSearchParams(next);
        }, 300);
        return () => clearTimeout(t);
    }, [searchInput, urlSearch, searchParams, setSearchParams]);

    useEffect(() => {
        let active = true;
        const params = new URLSearchParams();
        if (category !== "All") params.set("category", category);
        if (brand !== "All") params.set("brand", brand);
        if (size) params.set("size", size);
        if (color) params.set("color", color);
        if (minPrice) params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);
        if (minRating) params.set("minRating", minRating);
        if (flag) params.set("flag", flag);
        if (urlSearch.trim()) params.set("search", urlSearch.trim());
        params.set("sort", sort);
        params.set("page", String(page));
        params.set("limit", "9");

        api.get(`/products?${params.toString()}`)
            .then((res) => {
                if (!active) return;
                setItems(res.data?.data || []);
                setMeta(
                    res.data?.meta || { total: 0, page: 1, pages: 1, brands: [] }
                );
                setError("");
            })
            .catch((err) => {
                if (!active) return;
                setError(
                    err.response?.data?.message ||
                        "Failed to load products. Make sure the backend server is running."
                );
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [
        category,
        brand,
        size,
        color,
        minPrice,
        maxPrice,
        minRating,
        flag,
        urlSearch,
        sort,
        page,
    ]);

    useEffect(() => {
        if (loading || !items.length || !gridRef.current) return undefined;
        const ctx = gsap.context(() => {
            gsap.from(".aura-product-card", {
                y: 26,
                opacity: 0,
                duration: 0.55,
                stagger: 0.06,
                ease: "power3.out",
                clearProps: "transform",
            });
        }, gridRef);
        return () => ctx.revert();
    }, [loading, items]);

    const clearFilters = () => {
        setSearchInput("");
        setLoading(true);
        setSearchParams({});
    };

    return (
        <div className="min-h-screen text-[#F8F6F2]">
            <Navbar />

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="aura-card mb-8 flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-end sm:p-8">
                    <div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#E2B887]">
                            <Sparkles className="h-3.5 w-3.5 text-[#E2B887]" />
                            Situn Collation
                        </span>
                        <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-[#F8F6F2] sm:text-4xl">
                            {category === "All" ? "All Collections" : category}
                        </h1>
                        <p className="mt-1 text-sm text-[#A1A1AA]">
                            {meta.total} curated piece
                            {meta.total === 1 ? "" : "s"} crafted in small
                            batches
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setFiltersOpen((o) => !o)}
                            className="aura-btn-secondary inline-flex cursor-pointer items-center gap-2 px-3.5 py-2 text-sm lg:hidden"
                        >
                            <SlidersHorizontal className="h-4 w-4" />
                            <span>Filters</span>
                        </button>

                        <select
                            aria-label="Sort products"
                            value={sort}
                            onChange={(e) => updateParam("sort", e.target.value)}
                            className="aura-input w-auto"
                        >
                            <option value="newest">Sort: Newest</option>
                            <option value="popularity">Sort: Popularity</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                            <option value="rating">Sort: Highest Rated</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <aside
                        className={`space-y-6 lg:col-span-3 ${
                            filtersOpen ? "block" : "hidden lg:block"
                        }`}
                    >
                        <div className="aura-card space-y-5 rounded-2xl p-5">
                            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                                <h2 className="text-sm font-semibold text-[#F8F6F2]">
                                    Refine Search
                                </h2>
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#E2B887] hover:underline"
                                >
                                    <X className="h-3.5 w-3.5" />
                                    Clear all
                                </button>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
                                    Search
                                </label>
                                <input
                                    type="search"
                                    value={searchInput}
                                    onChange={(e) =>
                                        setSearchInput(e.target.value)
                                    }
                                    placeholder="Product name or SKU..."
                                    className="aura-input"
                                />
                            </div>

                            <div>
                                <p className="mb-2 text-xs font-medium text-[#A1A1AA]">
                                    Category
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {CATEGORIES.map((cat) => (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() =>
                                                updateParam("category", cat)
                                            }
                                            className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition ${
                                                category === cat
                                                    ? "border-[#E2B887] aura-gradient-accent text-[#07070A]"
                                                    : "border-white/[0.08] bg-white/[0.04] text-[#F8F6F2] hover:border-[#E2B887]"
                                            }`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
                                    Brand
                                </label>
                                <select
                                    value={brand}
                                    onChange={(e) =>
                                        updateParam("brand", e.target.value)
                                    }
                                    className="aura-input"
                                >
                                    <option value="All">All Brands</option>
                                    {(meta.brands || []).map((b) => (
                                        <option
                                            key={b.id || b._id}
                                            value={b.name}
                                        >
                                            {b.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <p className="mb-1.5 text-xs font-medium text-[#A1A1AA]">
                                    Price Range (INR)
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                    <input
                                        type="number"
                                        min="0"
                                        placeholder="Min"
                                        value={minPrice}
                                        onChange={(e) =>
                                            updateParam(
                                                "minPrice",
                                                e.target.value
                                            )
                                        }
                                        className="aura-input"
                                    />
                                    <input
                                        type="number"
                                        min="0"
                                        placeholder="Max"
                                        value={maxPrice}
                                        onChange={(e) =>
                                            updateParam(
                                                "maxPrice",
                                                e.target.value
                                            )
                                        }
                                        className="aura-input"
                                    />
                                </div>
                            </div>

                            <div>
                                <p className="mb-2 text-xs font-medium text-[#A1A1AA]">
                                    Size
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {SIZES.map((s) => (
                                        <button
                                            key={s}
                                            type="button"
                                            onClick={() =>
                                                updateParam(
                                                    "size",
                                                    size === s ? "" : s
                                                )
                                            }
                                            className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                                                size === s
                                                    ? "border-[#F8F6F2] aura-gradient-accent text-[#07070A]"
                                                    : "border-white/[0.08] bg-white/[0.04] text-[#F8F6F2] hover:border-[#E2B887]"
                                            }`}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <p className="mb-2 text-xs font-medium text-[#A1A1AA]">
                                    Colour
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {COLORS.map((c) => (
                                        <button
                                            key={c}
                                            type="button"
                                            onClick={() =>
                                                updateParam(
                                                    "color",
                                                    color === c ? "" : c
                                                )
                                            }
                                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                                                color === c
                                                    ? "border-[#F8F6F2] aura-gradient-accent text-[#07070A]"
                                                    : "border-white/[0.08] bg-white/[0.04] text-[#F8F6F2] hover:border-[#E2B887]"
                                            }`}
                                        >
                                            <span
                                                className={`h-2.5 w-2.5 rounded-full ${
                                                    COLOR_DOT[c] || "bg-stone-500"
                                                }`}
                                            />
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
                                    Minimum Rating
                                </label>
                                <select
                                    value={minRating}
                                    onChange={(e) =>
                                        updateParam("minRating", e.target.value)
                                    }
                                    className="aura-input"
                                >
                                    <option value="">Any rating</option>
                                    <option value="4">4.0★ &amp; above</option>
                                    <option value="4.5">4.5★ &amp; above</option>
                                </select>
                            </div>
                        </div>
                    </aside>

                    <div ref={gridRef} className="lg:col-span-9">
                        {error ? (
                            <div className="aura-card rounded-2xl p-8 text-center">
                                <p className="text-sm font-medium text-rose-400">
                                    {error}
                                </p>
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="aura-btn-secondary mt-4 cursor-pointer px-4 py-2 text-sm"
                                >
                                    Retry
                                </button>
                            </div>
                        ) : loading ? (
                            <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-3">
                                {[1, 2, 3, 4, 5, 6].map((n) => (
                                    <div
                                        key={n}
                                        className="aura-card h-96 animate-pulse rounded-2xl"
                                    />
                                ))}
                            </div>
                        ) : items.length === 0 ? (
                            <div className="aura-card rounded-2xl p-12 text-center">
                                <p className="font-display text-2xl font-semibold text-[#F8F6F2]">
                                    No products matched your filters
                                </p>
                                <p className="mt-1 text-sm text-[#A1A1AA]">
                                    Try removing some filters or searching a
                                    broader term.
                                </p>
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="aura-btn-accent mt-5 cursor-pointer px-6 py-2.5 text-sm"
                                >
                                    Clear All Filters
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-3">
                                    {items.map((product) => {
                                        const pid = product.id || product._id;
                                        return (
                                            <ProductCard
                                                key={pid}
                                                product={product}
                                                isWishlisted={wishlistIds.has(
                                                    pid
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

                                {meta.pages > 1 && (
                                    <div className="mt-10 flex items-center justify-center gap-2">
                                        {Array.from(
                                            { length: meta.pages },
                                            (_, idx) => idx + 1
                                        ).map((pNum) => (
                                            <button
                                                key={pNum}
                                                type="button"
                                                onClick={() =>
                                                    updateParam("page", pNum)
                                                }
                                                className={`h-10 w-10 cursor-pointer rounded-full border text-sm font-semibold transition ${
                                                    page === pNum
                                                        ? "border-[#E2B887] aura-gradient-accent text-[#07070A] shadow-sm"
                                                        : "border-white/[0.08] bg-white/[0.04] text-[#F8F6F2] hover:border-[#E2B887]"
                                                }`}
                                            >
                                                {pNum}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
