import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "../context/useStore";
import { formatMoney } from "../utils/billing";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export default function WishlistPage() {
    const { wishlist, toggleWishlist, moveWishlistToCart } = useStore();

    return (
        <div className="min-h-screen text-[#F8F6F2]">
            <Navbar />

            <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="mb-8 flex items-end justify-between border-b border-white/[0.08] pb-5">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A1A1AA]">
                            Saved Items
                        </p>
                        <h1 className="mt-1 text-3xl font-semibold">
                            Wishlist ({wishlist.length})
                        </h1>
                    </div>
                    <Link
                        to="/shop"
                        className="aura-btn-secondary px-4 py-2 text-sm"
                    >
                        Continue Shopping
                    </Link>
                </div>

                {wishlist.length === 0 ? (
                    <div className="aura-card flex flex-col items-center rounded-2xl p-14 text-center">
                        <Heart className="h-10 w-10 text-[#D4D4D0]" />
                        <h2 className="mt-4 text-lg font-semibold">
                            Your wishlist is empty
                        </h2>
                        <p className="mt-1 max-w-sm text-sm text-[#A1A1AA]">
                            Save favorite coats, knitwear, and footwear while
                            browsing to revisit or move them to your bag later.
                        </p>
                        <Link
                            to="/shop"
                            className="aura-btn-primary mt-6 px-6 py-2.5 text-sm"
                        >
                            Explore Collection
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
                        {wishlist.map((product) => {
                            const pid = product.id || product._id;
                            return (
                                <div
                                    key={pid}
                                    className="aura-card flex flex-col overflow-hidden rounded-xl"
                                >
                                    <Link
                                        to={`/product/${pid}`}
                                        className="aspect-[4/5] bg-[#14141A]"
                                    >
                                        <img
                                            src={
                                                product.image ||
                                                product.images?.[0]
                                            }
                                            alt={product.name}
                                            className="h-full w-full object-cover object-top"
                                        />
                                    </Link>
                                    <div className="flex flex-1 flex-col justify-between p-4">
                                        <div>
                                            <p className="text-xs text-[#A1A1AA]">
                                                {product.brand ||
                                                    product.category}
                                            </p>
                                            <Link
                                                to={`/product/${pid}`}
                                                className="mt-1 block text-sm font-medium text-[#F8F6F2] hover:underline"
                                            >
                                                {product.name}
                                            </Link>
                                            <p className="mt-1 text-sm font-semibold">
                                                {formatMoney(product.price)}
                                            </p>
                                        </div>

                                        <div className="mt-4 flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    moveWishlistToCart(product)
                                                }
                                                className="aura-btn-primary flex flex-1 cursor-pointer items-center justify-center gap-1.5 py-2 text-xs"
                                            >
                                                <ShoppingBag className="h-3.5 w-3.5" />
                                                Move to Bag
                                            </button>
                                            <button
                                                type="button"
                                                aria-label="Remove"
                                                onClick={() =>
                                                    toggleWishlist(product)
                                                }
                                                className="aura-btn-secondary cursor-pointer px-3 py-2 text-rose-400"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}
