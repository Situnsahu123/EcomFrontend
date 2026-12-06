import { memo, useRef, useState } from "react";
import { Eye, Heart, ShoppingBag, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { formatMoney } from "../utils/billing";
import { gsap } from "../utils/gsapSetup";

function ProductCardComponent({
    product,
    isWishlisted,
    onToggleWishlist,
    onAddToCart,
    onQuickView,
}) {
    const [hovered, setHovered] = useState(false);
    const cardRef = useRef(null);
    const pid = product.id || product._id;
    const primaryImg = product.image || product.images?.[0];
    const secondaryImg = product.images?.[1] || primaryImg;
    const outOfStock = product.stock != null && product.stock <= 0;
    const hasDiscount =
        product.originalPrice && product.originalPrice > product.price;
    const discountPercent = hasDiscount
        ? Math.round(
              ((product.originalPrice - product.price) / product.originalPrice) *
                  100
          )
        : 0;

    const handleEnter = () => {
        setHovered(true);
        if (cardRef.current) {
            gsap.to(cardRef.current, {
                y: -4,
                duration: 0.3,
                ease: "power2.out",
            });
        }
    };

    const handleLeave = () => {
        setHovered(false);
        if (cardRef.current) {
            gsap.to(cardRef.current, {
                y: 0,
                duration: 0.3,
                ease: "power2.out",
            });
        }
    };

    return (
        <article
            ref={cardRef}
            onMouseEnter={handleEnter}
            onMouseLeave={handleLeave}
            className="aura-card aura-card-hover aura-product-card group flex flex-col overflow-hidden rounded-2xl"
        >
            <div className="relative aspect-[3/4] overflow-hidden bg-[#14141A]">
                <Link to={`/product/${pid}`} className="block h-full w-full">
                    <img
                        src={hovered ? secondaryImg : primaryImg}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                    />
                </Link>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#07070A]/75 via-[#07070A]/20 to-transparent" />

                <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                    {product.tag && (
                        <span className="rounded-full border border-white/15 bg-[#0B0B10]/80 px-2 py-0.5 text-[10px] font-medium tracking-wide text-[#F8F6F2] backdrop-blur-md">
                            {product.tag}
                        </span>
                    )}
                    {discountPercent > 0 && (
                        <span className="aura-gradient-accent rounded-full px-2 py-0.5 text-[10px] font-bold text-[#07070A]">
                            -{discountPercent}%
                        </span>
                    )}
                </div>

                <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
                    <button
                        type="button"
                        aria-label="Toggle wishlist"
                        onClick={() => onToggleWishlist(product)}
                        className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition duration-300 ${
                            isWishlisted
                                ? "border-[#E2B887]/50 bg-[#E2B887]/20 text-[#E2B887]"
                                : "border-white/15 bg-[#0B0B10]/70 text-[#F8F6F2] hover:border-[#E2B887]/50 hover:text-[#E2B887]"
                        }`}
                    >
                        <Heart
                            className="h-3.5 w-3.5"
                            fill={isWishlisted ? "currentColor" : "none"}
                        />
                    </button>
                    {onQuickView && (
                        <button
                            type="button"
                            aria-label="Quick view"
                            onClick={() => onQuickView(product)}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#0B0B10]/70 text-[#F8F6F2] backdrop-blur-md transition duration-300 hover:border-[#E2B887]/60 hover:text-[#E2B887]"
                        >
                            <Eye className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#A1A1AA]">
                        <span className="truncate font-medium tracking-wide text-[#E2B887]">
                            {product.brand || product.company || "Situn Collation"}
                        </span>
                        <span className="flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium text-[#F8F6F2]">
                            <Star className="h-2.5 w-2.5 fill-[#E2B887] text-[#E2B887]" />
                            {Number(product.ratingAverage || 4.7).toFixed(1)}
                        </span>
                    </div>

                    <Link
                        to={`/product/${pid}`}
                        className="mt-1.5 block truncate text-xs font-semibold text-[#F8F6F2] transition hover:text-[#E2B887] sm:text-sm"
                    >
                        {product.name}
                    </Link>

                    <div className="mt-1.5 flex items-baseline gap-2">
                        <span className="text-xs font-bold text-[#F8F6F2] sm:text-sm">
                            {formatMoney(product.price)}
                        </span>
                        {hasDiscount && (
                            <span className="text-[11px] text-[#71717A] line-through">
                                {formatMoney(product.originalPrice)}
                            </span>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    disabled={outOfStock}
                    onClick={() => onAddToCart(product)}
                    className="aura-btn-primary mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 py-2 text-[11px] sm:mt-4 sm:py-2.5 sm:text-xs disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>{outOfStock ? "Out of stock" : "Add to bag"}</span>
                </button>
            </div>
        </article>
    );
}

export const ProductCard = memo(ProductCardComponent);
