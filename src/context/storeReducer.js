export function readJsonStorage(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

const initialToken = localStorage.getItem("token") || "";

export const initialStoreState = {
    token: initialToken,
    user: readJsonStorage("user", null),
    authChecking: Boolean(initialToken),
    products: [],
    categories: [],
    brands: [],
    wishlist: readJsonStorage("wishlist", []),
    cart: readJsonStorage("cart", []),
    coupon: null,
    orders: [],
    notifications: [],
    searchQuery: "",
    cartOpen: false,
    quickViewProduct: null,
    loadingProducts: true,
    toast: null,
};

function itemMatches(item, productId, size, color) {
    const id = item.id || item.product;
    if (id !== productId) return false;
    if (size && item.size !== size) return false;
    if (color && item.color !== color) return false;
    return true;
}

export function storeReducer(state, action) {
    switch (action.type) {
        case "AUTH_SUCCESS":
            return {
                ...state,
                token: action.payload.token,
                user: action.payload.user,
                authChecking: false,
            };
        case "SET_USER":
            return { ...state, user: action.payload };
        case "SET_AUTH_CHECKING":
            return { ...state, authChecking: action.payload };
        case "LOGOUT":
            return {
                ...state,
                token: "",
                user: null,
                authChecking: false,
                cart: [],
                wishlist: [],
                coupon: null,
                orders: [],
                notifications: [],
                cartOpen: false,
            };
        case "SET_PRODUCTS":
            return {
                ...state,
                products: action.payload.products,
                categories: action.payload.categories || state.categories,
                brands: action.payload.brands || state.brands,
                loadingProducts: false,
            };
        case "SET_LOADING_PRODUCTS":
            return { ...state, loadingProducts: action.payload };
        case "SET_CART":
            return {
                ...state,
                cart: action.payload.items,
                coupon: action.payload.couponCode
                    ? { code: action.payload.couponCode }
                    : state.coupon,
            };
        case "SET_COUPON":
            return { ...state, coupon: action.payload };
        case "ADD_LOCAL_CART": {
            const { product, qty = 1, size, color } = action.payload;
            const pid = product.id || product._id;
            const chosenSize = size || product.sizes?.[0] || "M";
            const chosenColor = color || product.colors?.[0] || "Obsidian";
            const exists = state.cart.find((item) =>
                itemMatches(item, pid, chosenSize, chosenColor)
            );
            const nextCart = exists
                ? state.cart.map((item) =>
                      itemMatches(item, pid, chosenSize, chosenColor)
                          ? { ...item, qty: item.qty + qty }
                          : item
                  )
                : [
                      ...state.cart,
                      {
                          id: pid,
                          product: pid,
                          sku: product.sku || "",
                          hsnCode: product.hsnCode || "6203",
                          name: product.name,
                          brand: product.brand || product.company || "Situn Collation",
                          category: product.category,
                          price: product.price,
                          originalPrice: product.originalPrice || product.price,
                          gstRate: product.gstRate ?? 12,
                          image: product.image || product.images?.[0] || "",
                          size: chosenSize,
                          color: chosenColor,
                          qty,
                      },
                  ];
            return { ...state, cart: nextCart };
        }
        case "UPDATE_LOCAL_CART": {
            const { productId, size, color, qty, nextSize, nextColor } =
                action.payload;
            const nextCart = state.cart
                .map((item) => {
                    if (!itemMatches(item, productId, size, color)) return item;
                    return {
                        ...item,
                        qty: qty != null ? qty : item.qty,
                        size: nextSize || item.size,
                        color: nextColor || item.color,
                    };
                })
                .filter((item) => item.qty > 0);
            return { ...state, cart: nextCart };
        }
        case "REMOVE_LOCAL_CART": {
            const { productId, size, color } = action.payload;
            return {
                ...state,
                cart: state.cart.filter(
                    (item) => !itemMatches(item, productId, size, color)
                ),
            };
        }
        case "CLEAR_CART":
            return { ...state, cart: [], coupon: null };
        case "SET_WISHLIST":
            return { ...state, wishlist: action.payload };
        case "TOGGLE_LOCAL_WISHLIST": {
            const product = action.payload;
            const pid = product.id || product._id;
            const exists = state.wishlist.some((w) => (w.id || w._id) === pid);
            const next = exists
                ? state.wishlist.filter((w) => (w.id || w._id) !== pid)
                : [product, ...state.wishlist];
            return { ...state, wishlist: next };
        }
        case "SET_CART_OPEN":
            return { ...state, cartOpen: action.payload };
        case "SET_QUICK_VIEW":
            return { ...state, quickViewProduct: action.payload };
        case "SET_SEARCH":
            return { ...state, searchQuery: action.payload };
        case "SET_ORDERS":
            return { ...state, orders: action.payload };
        case "ADD_ORDER":
            return {
                ...state,
                orders: [action.payload, ...state.orders],
                cart: [],
                coupon: null,
                cartOpen: false,
            };
        case "SET_NOTIFICATIONS":
            return { ...state, notifications: action.payload };
        case "SET_TOAST":
            return { ...state, toast: action.payload };
        default:
            return state;
    }
}
