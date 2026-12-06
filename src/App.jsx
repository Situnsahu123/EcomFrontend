import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { StoreProvider } from "./context/StoreContext";
import { CartDrawer } from "./component/CartDrawer";
import { ProtectedRoute } from "./component/ProtectedRoute";
import { QuickViewModal } from "./component/QuickViewModal";

const HeroPage = lazy(() => import("./component/HeroPage"));
const ShopPage = lazy(() => import("./component/ShopPage"));
const ProductDetailPage = lazy(() => import("./component/ProductDetailPage"));
const WishlistPage = lazy(() => import("./component/WishlistPage"));
const CartPage = lazy(() => import("./component/CartPage"));
const Login = lazy(() => import("./component/Login"));
const Signup = lazy(() => import("./component/Signup"));
const ForgotPasswordPage = lazy(() => import("./component/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./component/ResetPasswordPage"));
const Home = lazy(() => import("./component/Home"));
const ProfilePage = lazy(() => import("./component/ProfilePage"));
const OrdersPage = lazy(() => import("./component/OrdersPage"));
const PurchasePage = lazy(() => import("./component/PurchasePage"));
const AdminPage = lazy(() => import("./component/AdminPage"));

function PageLoader() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-white/[0.04]">
            <div className="aura-card rounded-lg px-6 py-4 text-sm font-medium text-[#A1A1AA]">
                Loading...
            </div>
        </div>
    );
}

function App() {
    return (
        <StoreProvider>
            <BrowserRouter>
                <CartDrawer />
                <QuickViewModal />
                <Suspense fallback={<PageLoader />}>
                    <Routes>
                        <Route path="/" element={<HeroPage />} />
                        <Route path="/hero" element={<HeroPage />} />
                        <Route path="/shop" element={<ShopPage />} />
                        <Route path="/product/:id" element={<ProductDetailPage />} />
                        <Route path="/wishlist" element={<WishlistPage />} />
                        <Route path="/cart" element={<CartPage />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Signup />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/reset-password" element={<ResetPasswordPage />} />
                        <Route
                            path="/home"
                            element={
                                <ProtectedRoute>
                                    <Home />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/profile"
                            element={
                                <ProtectedRoute>
                                    <ProfilePage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/orders"
                            element={
                                <ProtectedRoute>
                                    <OrdersPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/checkout"
                            element={
                                <ProtectedRoute>
                                    <PurchasePage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/purchase"
                            element={
                                <ProtectedRoute>
                                    <PurchasePage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin"
                            element={
                                <ProtectedRoute requireAdmin>
                                    <AdminPage />
                                </ProtectedRoute>
                            }
                        />
                    </Routes>
                </Suspense>
            </BrowserRouter>
        </StoreProvider>
    );
}

export default App;
