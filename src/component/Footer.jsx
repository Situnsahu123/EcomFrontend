import { Link } from "react-router-dom";

export function Footer() {
    return (
        <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#07070A] text-[#A1A1AA] print:hidden">
            <div className="aura-gradient-accent h-px w-full opacity-75" />
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
                <div>
                    <p className="font-display text-2xl font-semibold tracking-[0.22em] text-[#F8F6F2]">
                        SITUN COLLATION
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                        Architectural essentials, small-batch outerwear, and
                        warm editorial silhouettes crafted for lasting wear.
                    </p>
                    <span className="mt-4 inline-block rounded-full border border-[#E2B887]/30 bg-[#E2B887]/10 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#E2B887] uppercase">
                        Mumbai • New Delhi • Bengaluru
                    </span>
                </div>

                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E2B887]">
                        Collections
                    </p>
                    <ul className="mt-4 space-y-2.5 text-sm">
                        <li>
                            <Link
                                to="/shop?category=Women"
                                className="transition hover:text-[#F8F6F2]"
                            >
                                Women
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/shop?category=Men"
                                className="transition hover:text-[#F8F6F2]"
                            >
                                Men
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/shop?category=Kids"
                                className="transition hover:text-[#F8F6F2]"
                            >
                                Kids
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/shop?category=Footwear"
                                className="transition hover:text-[#F8F6F2]"
                            >
                                Footwear
                            </Link>
                        </li>
                    </ul>
                </div>

                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E2B887]">
                        Account &amp; Orders
                    </p>
                    <ul className="mt-4 space-y-2.5 text-sm">
                        <li>
                            <Link
                                to="/profile"
                                className="transition hover:text-[#F8F6F2]"
                            >
                                Profile &amp; Addresses
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/orders"
                                className="transition hover:text-[#F8F6F2]"
                            >
                                Track Orders &amp; Invoices
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/wishlist"
                                className="transition hover:text-[#F8F6F2]"
                            >
                                Saved Wishlist
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/cart"
                                className="transition hover:text-[#F8F6F2]"
                            >
                                Shopping Bag
                            </Link>
                        </li>
                    </ul>
                </div>

                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E2B887]">
                        Billing &amp; Support
                    </p>
                    <p className="mt-4 text-xs leading-relaxed text-[#A1A1AA]">
                        14 Kala Ghoda Design District, Fort, Mumbai 400001
                    </p>
                    <p className="mt-2 text-xs text-[#F8F6F2]">
                        GSTIN: 27AABCA1234F1Z5
                    </p>
                    <p className="mt-2 text-xs text-[#A1A1AA]">
                        Complimentary express delivery on orders ₹2,499+
                    </p>
                </div>
            </div>

            <div className="border-t border-white/[0.06] px-4 py-4 text-center text-xs text-[#71717A]">
                © {new Date().getFullYear()} Situn Collation Retail Pvt. Ltd. All
                rights reserved.
            </div>
        </footer>
    );
}
