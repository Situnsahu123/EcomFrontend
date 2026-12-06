import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { calculateBill } from "../utils/billing";
import { initialStoreState, storeReducer } from "../context/storeReducer";
import { ProductCard } from "../component/ProductCard";
import { Login } from "../component/Login";
import { StoreProvider } from "../context/StoreContext";
import CartPage from "../component/CartPage";

describe("Billing GST Engine", () => {
    it("computes intra-state CGST + SGST and free shipping at >= 2499", () => {
        const bill = calculateBill(
            [{ price: 3000, qty: 1, gstRate: 12 }],
            { customerState: "Maharashtra", shippingMethod: "standard" }
        );
        expect(bill.subtotal).toBe(3000);
        expect(bill.taxType).toBe("CGST+SGST");
        expect(bill.cgst).toBe(180);
        expect(bill.sgst).toBe(180);
        expect(bill.igst).toBe(0);
        expect(bill.shippingFee).toBe(0);
        expect(bill.grandTotal).toBe(3360);
    });

    it("computes inter-state IGST and coupon discount cap", () => {
        const bill = calculateBill(
            [{ price: 2000, qty: 1, gstRate: 18 }],
            {
                customerState: "Karnataka",
                shippingMethod: "standard",
                coupon: {
                    code: "WELCOME10",
                    discountType: "percentage",
                    discountValue: 10,
                    minOrderAmount: 1000,
                    maxDiscount: 500,
                },
            }
        );
        expect(bill.discountAmount).toBe(200);
        expect(bill.taxableTotal).toBe(1800);
        expect(bill.taxType).toBe("IGST");
        expect(bill.igst).toBe(324);
        expect(bill.shippingFee).toBe(99);
        expect(bill.grandTotal).toBe(2223);
    });
});

describe("Store Reducer", () => {
    it("adds, updates, and clears cart items cleanly", () => {
        const product = {
            id: "p1",
            name: "Wool Coat",
            category: "Women",
            price: 4999,
            gstRate: 12,
            sizes: ["M"],
            colors: ["Obsidian"],
            image: "https://example.com/coat.jpg",
        };
        const s1 = storeReducer(initialStoreState, {
            type: "ADD_LOCAL_CART",
            payload: { product, qty: 1, size: "M", color: "Obsidian" },
        });
        expect(s1.cart).toHaveLength(1);
        expect(s1.cart[0].qty).toBe(1);

        const s2 = storeReducer(s1, {
            type: "UPDATE_LOCAL_CART",
            payload: { productId: "p1", size: "M", color: "Obsidian", qty: 3 },
        });
        expect(s2.cart[0].qty).toBe(3);

        const s3 = storeReducer(s2, { type: "LOGOUT" });
        expect(s3.cart).toHaveLength(0);
        expect(s3.token).toBe("");
    });
});

describe("Frontend Components", () => {
    it("renders ProductCard and triggers Add to Bag and Wishlist callbacks", () => {
        const onAdd = vi.fn();
        const onWish = vi.fn();
        const product = {
            id: "prod-1",
            name: "Monochrome Utility Jacket",
            brand: "AURA Menswear",
            category: "Men",
            price: 3499,
            originalPrice: 4499,
            gstRate: 12,
            stock: 8,
            ratingAverage: 4.8,
            image: "https://example.com/jacket.jpg",
        };

        render(
            <MemoryRouter>
                <ProductCard
                    product={product}
                    isWishlisted={false}
                    onAddToCart={onAdd}
                    onToggleWishlist={onWish}
                />
            </MemoryRouter>
        );

        expect(screen.getByText("Monochrome Utility Jacket")).toBeInTheDocument();
        expect(screen.getByText("-22%")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: /Add to bag/i }));
        expect(onAdd).toHaveBeenCalledWith(product);

        fireEvent.click(screen.getByRole("button", { name: /Toggle wishlist/i }));
        expect(onWish).toHaveBeenCalledWith(product);
    });

    it("renders Login form with Forgot password link", () => {
        render(
            <StoreProvider>
                <MemoryRouter>
                    <Login />
                </MemoryRouter>
            </StoreProvider>
        );

        expect(screen.getByText("Sign in to Situn Collation")).toBeInTheDocument();
        expect(screen.getByText("Forgot password?")).toBeInTheDocument();
        expect(screen.getByLabelText("Email address")).toBeInTheDocument();
    });

    it("renders CartPage empty state cleanly", () => {
        localStorage.removeItem("cart");
        render(
            <StoreProvider>
                <MemoryRouter>
                    <CartPage />
                </MemoryRouter>
            </StoreProvider>
        );

        expect(screen.getByText("Your bag is empty")).toBeInTheDocument();
    });
});
