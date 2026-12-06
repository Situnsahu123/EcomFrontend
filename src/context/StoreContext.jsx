import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import api from "../api/axiosInstance";
import { calculateBill } from "../utils/billing";
import { initialStoreState, storeReducer } from "./storeReducer";
import { StoreContext } from "./storeContextValue";

export function StoreProvider({ children }) {
    const [state, dispatch] = useReducer(storeReducer, initialStoreState);
    const toastTimerRef = useRef(null);

    const showToast = useCallback((message, type = "success") => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        dispatch({ type: "SET_TOAST", payload: { message, type } });
        toastTimerRef.current = setTimeout(() => {
            dispatch({ type: "SET_TOAST", payload: null });
        }, 2800);
    }, []);

    useEffect(() => {
        localStorage.setItem("cart", JSON.stringify(state.cart));
    }, [state.cart]);

    useEffect(() => {
        localStorage.setItem("wishlist", JSON.stringify(state.wishlist));
    }, [state.wishlist]);

    const refreshProducts = useCallback(async () => {
        dispatch({ type: "SET_LOADING_PRODUCTS", payload: true });
        try {
            const response = await api.get("/products?limit=100");
            dispatch({
                type: "SET_PRODUCTS",
                payload: {
                    products: response.data?.data || [],
                    categories: response.data?.meta?.categories || [],
                    brands: response.data?.meta?.brands || [],
                },
            });
        } catch {
            dispatch({ type: "SET_LOADING_PRODUCTS", payload: false });
        }
    }, []);

    useEffect(() => {
        let active = true;
        api.get("/products?limit=100")
            .then((res) => {
                if (!active) return;
                dispatch({
                    type: "SET_PRODUCTS",
                    payload: {
                        products: res.data?.data || [],
                        categories: res.data?.meta?.categories || [],
                        brands: res.data?.meta?.brands || [],
                    },
                });
            })
            .catch(() => {
                if (active) {
                    dispatch({ type: "SET_LOADING_PRODUCTS", payload: false });
                }
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!state.token) return;
        let active = true;

        Promise.all([
            api.get("/me").catch(() => null),
            api.get("/cart").catch(() => null),
            api.get("/wishlist").catch(() => null),
            api.get("/me/notifications").catch(() => null),
        ])
            .then(([meRes, cartRes, wishRes, notifRes]) => {
                if (!active) return;
                if (meRes?.data?.user) {
                    localStorage.setItem("user", JSON.stringify(meRes.data.user));
                    dispatch({ type: "SET_USER", payload: meRes.data.user });
                }
                if (cartRes?.data?.data?.items) {
                    dispatch({
                        type: "SET_CART",
                        payload: {
                            items: cartRes.data.data.items,
                            couponCode: cartRes.data.data.couponCode,
                        },
                    });
                }
                if (wishRes?.data?.data) {
                    dispatch({ type: "SET_WISHLIST", payload: wishRes.data.data });
                }
                if (notifRes?.data?.data) {
                    dispatch({
                        type: "SET_NOTIFICATIONS",
                        payload: notifRes.data.data,
                    });
                }
            })
            .finally(() => {
                if (active) {
                    dispatch({ type: "SET_AUTH_CHECKING", payload: false });
                }
            });

        return () => {
            active = false;
        };
    }, [state.token]);

    const loginUser = useCallback((token, user) => {
        if (token) localStorage.setItem("token", token);
        if (user) localStorage.setItem("user", JSON.stringify(user));
        dispatch({ type: "AUTH_SUCCESS", payload: { token, user } });
    }, []);

    const updateUserLocal = useCallback((user) => {
        if (user) localStorage.setItem("user", JSON.stringify(user));
        dispatch({ type: "SET_USER", payload: user });
    }, []);

    const logoutUser = useCallback(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("cart");
        localStorage.removeItem("wishlist");
        dispatch({ type: "LOGOUT" });
    }, []);

    const addToCart = useCallback(
        async (product, { qty = 1, size, color, openDrawer = false } = {}) => {
            const productId = product.id || product._id;
            const chosenSize = size || product.sizes?.[0] || "M";
            const chosenColor = color || product.colors?.[0] || "Obsidian";

            dispatch({
                type: "ADD_LOCAL_CART",
                payload: { product, qty, size: chosenSize, color: chosenColor },
            });
            if (openDrawer) dispatch({ type: "SET_CART_OPEN", payload: true });
            showToast(`Added ${product.name} (${chosenSize}) to bag`);

            if (state.token && productId) {
                try {
                    const res = await api.post("/cart/add", {
                        productId,
                        qty,
                        size: chosenSize,
                        color: chosenColor,
                    });
                    if (res.data?.data?.items) {
                        dispatch({
                            type: "SET_CART",
                            payload: { items: res.data.data.items },
                        });
                    }
                } catch (err) {
                    showToast(
                        err.response?.data?.message || "Could not sync item with bag",
                        "error"
                    );
                }
            }
        },
        [state.token, showToast]
    );

    const updateCartItem = useCallback(
        async ({ productId, size, color, qty, nextSize, nextColor }) => {
            dispatch({
                type: "UPDATE_LOCAL_CART",
                payload: { productId, size, color, qty, nextSize, nextColor },
            });
            if (state.token && productId) {
                try {
                    const res = await api.patch(`/cart/item/${productId}`, {
                        size,
                        color,
                        qty,
                        nextSize,
                        nextColor,
                    });
                    if (res.data?.data?.items) {
                        dispatch({
                            type: "SET_CART",
                            payload: { items: res.data.data.items },
                        });
                    }
                } catch (err) {
                    showToast(
                        err.response?.data?.message || "Stock limit reached",
                        "error"
                    );
                }
            }
        },
        [state.token, showToast]
    );

    const removeCartItem = useCallback(
        async ({ productId, size, color }) => {
            dispatch({
                type: "REMOVE_LOCAL_CART",
                payload: { productId, size, color },
            });
            if (state.token && productId) {
                try {
                    const params = new URLSearchParams();
                    if (size) params.set("size", size);
                    if (color) params.set("color", color);
                    const res = await api.delete(
                        `/cart/item/${productId}?${params.toString()}`
                    );
                    if (res.data?.data?.items) {
                        dispatch({
                            type: "SET_CART",
                            payload: { items: res.data.data.items },
                        });
                    }
                } catch {
                    // local cart already updated
                }
            }
        },
        [state.token]
    );

    const clearCart = useCallback(async () => {
        dispatch({ type: "CLEAR_CART" });
        if (state.token) {
            try {
                await api.delete("/cart");
            } catch {
                // ignore
            }
        }
    }, [state.token]);

    const applyCouponCode = useCallback(
        async (code, subtotal) => {
            const res = await api.post("/coupons/validate", { code, subtotal });
            const couponData = res.data?.data;
            dispatch({ type: "SET_COUPON", payload: couponData });
            if (state.token) {
                await api.post("/cart/coupon", { code }).catch(() => {});
            }
            showToast(`Coupon ${couponData.code} applied`);
            return couponData;
        },
        [state.token, showToast]
    );

    const removeCouponCode = useCallback(async () => {
        dispatch({ type: "SET_COUPON", payload: null });
        if (state.token) {
            await api.delete("/cart/coupon").catch(() => {});
        }
    }, [state.token]);

    const toggleWishlist = useCallback(
        async (product) => {
            const productId = product.id || product._id;
            dispatch({ type: "TOGGLE_LOCAL_WISHLIST", payload: product });

            if (state.token && productId) {
                try {
                    const res = await api.post("/wishlist/toggle", { productId });
                    if (res.data?.data) {
                        dispatch({ type: "SET_WISHLIST", payload: res.data.data });
                    }
                    showToast(res.data?.message || "Wishlist updated");
                } catch {
                    // local fallback already toggled
                }
            } else {
                showToast("Wishlist updated (sign in to sync across devices)");
            }
        },
        [state.token, showToast]
    );

    const moveWishlistToCart = useCallback(
        async (product) => {
            await addToCart(product, { qty: 1 });
            if (state.token) {
                try {
                    const res = await api.post(
                        `/wishlist/move-to-cart/${product.id || product._id}`
                    );
                    if (res.data?.data) {
                        dispatch({ type: "SET_WISHLIST", payload: res.data.data });
                    }
                } catch {
                    dispatch({ type: "TOGGLE_LOCAL_WISHLIST", payload: product });
                }
            } else {
                dispatch({ type: "TOGGLE_LOCAL_WISHLIST", payload: product });
            }
        },
        [addToCart, state.token]
    );

    const fetchMyOrders = useCallback(async () => {
        if (!state.token) return [];
        const res = await api.get("/orders/my");
        const orders = res.data?.data || [];
        dispatch({ type: "SET_ORDERS", payload: orders });
        return orders;
    }, [state.token]);

    const setSearchQuery = useCallback((q) => {
        dispatch({ type: "SET_SEARCH", payload: q });
    }, []);

    const setCartOpen = useCallback((open) => {
        dispatch({ type: "SET_CART_OPEN", payload: open });
    }, []);

    const setQuickViewProduct = useCallback((product) => {
        dispatch({ type: "SET_QUICK_VIEW", payload: product });
    }, []);

    const bill = useMemo(
        () => calculateBill(state.cart, { coupon: state.coupon }),
        [state.cart, state.coupon]
    );

    const wishlistIds = useMemo(
        () => new Set(state.wishlist.map((w) => w.id || w._id)),
        [state.wishlist]
    );

    const value = useMemo(
        () => ({
            ...state,
            bill,
            wishlistIds,
            loginUser,
            updateUserLocal,
            logoutUser,
            refreshProducts,
            addToCart,
            updateCartItem,
            removeCartItem,
            clearCart,
            applyCouponCode,
            removeCouponCode,
            toggleWishlist,
            moveWishlistToCart,
            fetchMyOrders,
            setSearchQuery,
            setCartOpen,
            setQuickViewProduct,
            showToast,
            dispatch,
        }),
        [
            state,
            bill,
            wishlistIds,
            loginUser,
            updateUserLocal,
            logoutUser,
            refreshProducts,
            addToCart,
            updateCartItem,
            removeCartItem,
            clearCart,
            applyCouponCode,
            removeCouponCode,
            toggleWishlist,
            moveWishlistToCart,
            fetchMyOrders,
            setSearchQuery,
            setCartOpen,
            setQuickViewProduct,
            showToast,
        ]
    );

    return (
        <StoreContext.Provider value={value}>
            {children}
            <AnimatePresence>
                {state.toast && (
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 12 }}
                        className={`fixed right-5 bottom-5 z-50 rounded-lg border px-4 py-3 text-sm font-medium shadow-lg print:hidden ${
                            state.toast.type === "error"
                                ? "border-rose-500/30 bg-rose-500/15 text-rose-300"
                                : "border-[#2E2E2E] aura-gradient-accent text-[#07070A]"
                        }`}
                    >
                        {state.toast.message}
                    </motion.div>
                )}
            </AnimatePresence>
        </StoreContext.Provider>
    );
}
