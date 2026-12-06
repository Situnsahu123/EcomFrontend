import { memo, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    ChevronDown,
    Heart,
    LogOut,
    Menu,
    Package,
    Search,
    Shield,
    ShoppingBag,
    Sparkles,
    User,
    X,
} from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";
import { useStore } from "../context/useStore";
import { formatMoney } from "../utils/billing";
import { gsap } from "../utils/gsapSetup";

const CATEGORY_LINKS = ["Women", "Men", "Kids", "Footwear", "Accessories"];

function NavbarComponent() {
    const navigate = useNavigate();
    const {
        user,
        token,
        bill,
        wishlist,
        setCartOpen,
        logoutUser,
        setSearchQuery,
    } = useStore();

    const [searchText, setSearchText] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
    const [categoriesOpen, setCategoriesOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const searchWrapperRef = useRef(null);
    const headerRef = useRef(null);

    const isAdmin = ["admin", "super_admin"].includes(user?.role);

    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from(".nav-stagger", {
                y: -6,
                opacity: 0,
                duration: 0.45,
                stagger: 0.04,
                ease: "power3.out",
                clearProps: "all",
            });
        }, headerRef);

        return () => ctx.revert();
    }, []);

    useEffect(() => {
        const trimmed = searchText.trim();
        if (!trimmed) return;
        const timer = setTimeout(() => {
            api.get(`/products/suggestions?q=${encodeURIComponent(trimmed)}`)
                .then((res) => setSuggestions(res.data?.data || []))
                .catch(() => setSuggestions([]));
        }, 250);

        return () => clearTimeout(timer);
    }, [searchText]);

    useEffect(() => {
        function handleClickOutside(e) {
            if (
                searchWrapperRef.current &&
                !searchWrapperRef.current.contains(e.target)
            ) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setSearchQuery(searchText.trim());
        setShowSuggestions(false);
        setMobileSearchOpen(false);
        setMobileOpen(false);
        navigate(
            searchText.trim()
                ? `/shop?search=${encodeURIComponent(searchText.trim())}`
                : "/shop"
        );
    };

    const handleLogout = () => {
        setAccountOpen(false);
        setMobileOpen(false);
        logoutUser();
        navigate("/login");
    };

    const navLinkClass = ({ isActive }) =>
        `nav-stagger text-sm font-medium transition duration-300 ${
            isActive
                ? "text-[#F8F6F2] underline decoration-[#E2B887] decoration-2 underline-offset-8"
                : "text-[#A1A1AA] hover:text-[#F8F6F2]"
        }`;

    return (
        <header
            ref={headerRef}
            className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#07070A]/78 backdrop-blur-xl print:hidden"
        >
            <div className="border-b border-white/[0.06] bg-[#0B0B10]/90 text-[#A1A1AA]">
                <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-1.5 text-center text-[10px] font-medium tracking-[0.18em] uppercase sm:text-[11px]">
                    <Sparkles className="h-3 w-3 shrink-0 text-[#E2B887]" />
                    <span className="truncate">
                        Atelier Edit • Code{" "}
                        <strong className="text-[#E2B887]">WELCOME10</strong> for
                        10% off ₹1,499+ • Free express shipping ₹2,499+
                    </span>
                </div>
            </div>

            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
                <div className="flex items-center gap-8">
                    <Link
                        to="/"
                        className="nav-stagger flex items-center gap-2 text-[#F8F6F2]"
                    >
                        <span className="font-display text-2xl font-semibold tracking-[0.22em]">
                            SITUN
                        </span>
                        <span className="hidden rounded-full border border-[#E2B887]/35 bg-[#E2B887]/10 px-2 py-0.5 text-[10px] font-semibold tracking-[0.14em] text-[#E2B887] uppercase sm:inline">
                            Collation
                        </span>
                    </Link>

                    <nav className="hidden items-center gap-6 lg:flex">
                        <NavLink to="/" end className={navLinkClass}>
                            Home
                        </NavLink>
                        <NavLink to="/shop" className={navLinkClass}>
                            Shop
                        </NavLink>

                        <div
                            className="nav-stagger relative"
                            onMouseEnter={() => setCategoriesOpen(true)}
                            onMouseLeave={() => setCategoriesOpen(false)}
                        >
                            <button
                                type="button"
                                onClick={() => setCategoriesOpen((o) => !o)}
                                className="flex cursor-pointer items-center gap-1 text-sm font-medium text-[#A1A1AA] transition duration-300 hover:text-[#F8F6F2]"
                            >
                                <span>Categories</span>
                                <ChevronDown className="h-3.5 w-3.5" />
                            </button>

                            <AnimatePresence>
                                {categoriesOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 6 }}
                                        className="aura-card absolute top-full left-0 mt-2.5 w-52 rounded-xl p-1.5"
                                    >
                                        {CATEGORY_LINKS.map((cat) => (
                                            <Link
                                                key={cat}
                                                to={`/shop?category=${encodeURIComponent(cat)}`}
                                                onClick={() =>
                                                    setCategoriesOpen(false)
                                                }
                                                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-[#F8F6F2] transition hover:bg-white/[0.06] hover:text-[#E2B887]"
                                            >
                                                <span>{cat}</span>
                                                <span className="h-1.5 w-1.5 rounded-full bg-[#E2B887]" />
                                            </Link>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <Link
                            to="/shop?flag=newArrival"
                            className="nav-stagger text-sm font-medium text-[#A1A1AA] transition duration-300 hover:text-[#F8F6F2]"
                        >
                            New Arrivals
                        </Link>
                    </nav>
                </div>

                <div
                    ref={searchWrapperRef}
                    className="nav-stagger relative hidden max-w-md flex-1 md:block"
                >
                    <form onSubmit={handleSearchSubmit} className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#E2B887]" />
                        <input
                            type="search"
                            value={searchText}
                            onFocus={() => setShowSuggestions(true)}
                            onChange={(e) => {
                                const val = e.target.value;
                                setSearchText(val);
                                if (!val.trim()) setSuggestions([]);
                                setShowSuggestions(true);
                            }}
                            placeholder="Search coats, silk, runners..."
                            className="w-full rounded-full border border-white/12 bg-white/[0.04] py-2 pr-4 pl-10 text-sm text-[#F8F6F2] placeholder:text-[#71717A] transition focus:border-[#E2B887]/60 focus:bg-white/[0.07] focus:outline-none"
                        />
                    </form>

                    {showSuggestions && suggestions.length > 0 && (
                        <div className="aura-card absolute top-full right-0 left-0 mt-1.5 overflow-hidden rounded-xl">
                            {suggestions.map((item) => (
                                <button
                                    key={item.id || item._id}
                                    type="button"
                                    onClick={() => {
                                        setShowSuggestions(false);
                                        navigate(`/product/${item.id || item._id}`);
                                    }}
                                    className="flex w-full cursor-pointer items-center justify-between gap-3 border-b border-white/[0.06] px-3.5 py-2.5 text-left last:border-none hover:bg-white/[0.06]"
                                >
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="h-9 w-9 rounded-md object-cover"
                                        />
                                        <div>
                                            <p className="text-sm font-medium text-[#F8F6F2]">
                                                {item.name}
                                            </p>
                                            <p className="text-xs text-[#A1A1AA]">
                                                {item.category} • {item.brand}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="text-xs font-semibold text-[#E2B887]">
                                        {formatMoney(item.price)}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="nav-stagger flex items-center gap-2 sm:gap-2.5">
                    <button
                        type="button"
                        aria-label="Toggle search"
                        onClick={() => setMobileSearchOpen((o) => !o)}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#F8F6F2] transition hover:border-[#E2B887]/50 md:hidden"
                    >
                        <Search className="h-4 w-4" />
                    </button>

                    <Link
                        to="/wishlist"
                        aria-label="Wishlist"
                        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#F8F6F2] transition hover:border-[#E2B887]/50 hover:text-[#E2B887]"
                    >
                        <Heart className="h-4 w-4" />
                        {wishlist.length > 0 && (
                            <span className="aura-gradient-accent absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-[#07070A]">
                                {wishlist.length}
                            </span>
                        )}
                    </Link>

                    <button
                        type="button"
                        aria-label="Open cart"
                        onClick={() => setCartOpen(true)}
                        className="relative flex h-9 cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 text-sm font-medium text-[#F8F6F2] transition hover:border-[#E2B887]/50"
                    >
                        <ShoppingBag className="h-4 w-4 text-[#E2B887]" />
                        <span className="hidden sm:inline">Bag</span>
                        <span className="aura-gradient-accent flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold text-[#07070A]">
                            {bill.itemCount}
                        </span>
                    </button>

                    {token && user ? (
                        <div className="relative hidden sm:block">
                            <button
                                type="button"
                                onClick={() => setAccountOpen((o) => !o)}
                                className="flex cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-sm font-medium text-[#F8F6F2] transition hover:border-[#E2B887]/50"
                            >
                                <User className="h-4 w-4 text-[#E2B887]" />
                                <span className="max-w-24 truncate">
                                    {user.name}
                                </span>
                                <ChevronDown className="h-3.5 w-3.5 text-[#A1A1AA]" />
                            </button>

                            <AnimatePresence>
                                {accountOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 6 }}
                                        className="aura-card absolute right-0 mt-2.5 w-56 rounded-xl p-1.5"
                                    >
                                        <div className="border-b border-white/[0.08] px-3 py-2.5">
                                            <p className="truncate text-xs font-semibold text-[#F8F6F2]">
                                                {user.name}
                                            </p>
                                            <p className="truncate text-[11px] text-[#A1A1AA]">
                                                {user.email}
                                            </p>
                                        </div>
                                        <Link
                                            to="/profile"
                                            onClick={() => setAccountOpen(false)}
                                            className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#F8F6F2] hover:bg-white/[0.06]"
                                        >
                                            <User className="h-4 w-4 text-[#E2B887]" />
                                            Profile &amp; Addresses
                                        </Link>
                                        <Link
                                            to="/orders"
                                            onClick={() => setAccountOpen(false)}
                                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#F8F6F2] hover:bg-white/[0.06]"
                                        >
                                            <Package className="h-4 w-4 text-[#E2B887]" />
                                            Orders &amp; GST Bills
                                        </Link>
                                        <Link
                                            to="/cart"
                                            onClick={() => setAccountOpen(false)}
                                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#F8F6F2] hover:bg-white/[0.06]"
                                        >
                                            <ShoppingBag className="h-4 w-4 text-[#E2B887]" />
                                            Shopping Bag
                                        </Link>
                                        {isAdmin && (
                                            <Link
                                                to="/admin"
                                                onClick={() =>
                                                    setAccountOpen(false)
                                                }
                                                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#E2B887] hover:bg-white/[0.06]"
                                            >
                                                <Shield className="h-4 w-4" />
                                                Admin Console
                                            </Link>
                                        )}
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-lg border-t border-white/[0.08] px-3 py-2 text-left text-sm text-rose-400 hover:bg-rose-500/10"
                                        >
                                            <LogOut className="h-4 w-4" />
                                            Sign out
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="hidden items-center gap-2 sm:flex">
                            <Link
                                to="/login"
                                className="aura-btn-secondary px-4 py-1.5 text-sm"
                            >
                                Sign in
                            </Link>
                            <Link
                                to="/signup"
                                className="aura-btn-primary px-4 py-1.5 text-sm"
                            >
                                Register
                            </Link>
                        </div>
                    )}

                    <button
                        type="button"
                        aria-label="Toggle menu"
                        onClick={() => setMobileOpen((o) => !o)}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#F8F6F2] lg:hidden"
                    >
                        {mobileOpen ? (
                            <X className="h-4 w-4" />
                        ) : (
                            <Menu className="h-4 w-4" />
                        )}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {mobileSearchOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-t border-white/[0.06] bg-[#0B0B10]/95 px-4 py-3 md:hidden"
                    >
                        <form onSubmit={handleSearchSubmit}>
                            <input
                                type="search"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                placeholder="Search coats, silk, runners..."
                                className="aura-input"
                            />
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-t border-white/[0.08] bg-[#0B0B10]/95 px-4 py-4 backdrop-blur-xl lg:hidden"
                    >
                        <div className="flex flex-col gap-2 text-sm">
                            <Link
                                to="/"
                                onClick={() => setMobileOpen(false)}
                                className="py-1.5 font-medium text-[#F8F6F2]"
                            >
                                Home
                            </Link>
                            <Link
                                to="/shop"
                                onClick={() => setMobileOpen(false)}
                                className="py-1.5 font-medium text-[#F8F6F2]"
                            >
                                Shop All
                            </Link>
                            <div className="flex flex-wrap gap-2 py-1">
                                {CATEGORY_LINKS.map((cat) => (
                                    <Link
                                        key={cat}
                                        to={`/shop?category=${encodeURIComponent(cat)}`}
                                        onClick={() => setMobileOpen(false)}
                                        className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#A1A1AA]"
                                    >
                                        {cat}
                                    </Link>
                                ))}
                            </div>
                            <Link
                                to="/shop?flag=newArrival"
                                onClick={() => setMobileOpen(false)}
                                className="py-1.5 font-medium text-[#F8F6F2]"
                            >
                                New Arrivals
                            </Link>
                            <Link
                                to="/cart"
                                onClick={() => setMobileOpen(false)}
                                className="py-1.5 font-medium text-[#F8F6F2]"
                            >
                                Bag ({bill.itemCount})
                            </Link>
                            {token && user ? (
                                <>
                                    <Link
                                        to="/profile"
                                        onClick={() => setMobileOpen(false)}
                                        className="py-1.5 font-medium text-[#F8F6F2]"
                                    >
                                        Profile &amp; Addresses
                                    </Link>
                                    <Link
                                        to="/orders"
                                        onClick={() => setMobileOpen(false)}
                                        className="py-1.5 font-medium text-[#F8F6F2]"
                                    >
                                        Orders &amp; GST Bills
                                    </Link>
                                    {isAdmin && (
                                        <Link
                                            to="/admin"
                                            onClick={() => setMobileOpen(false)}
                                            className="py-1.5 font-semibold text-[#E2B887]"
                                        >
                                            Admin Console
                                        </Link>
                                    )}
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="mt-1 text-left font-medium text-rose-400"
                                    >
                                        Sign out
                                    </button>
                                </>
                            ) : (
                                <div className="mt-2 grid grid-cols-2 gap-2">
                                    <Link
                                        to="/login"
                                        onClick={() => setMobileOpen(false)}
                                        className="aura-btn-secondary py-2 text-center"
                                    >
                                        Sign in
                                    </Link>
                                    <Link
                                        to="/signup"
                                        onClick={() => setMobileOpen(false)}
                                        className="aura-btn-primary py-2 text-center"
                                    >
                                        Register
                                    </Link>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}

export const Navbar = memo(NavbarComponent);
