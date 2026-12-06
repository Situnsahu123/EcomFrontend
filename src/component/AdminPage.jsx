import { useEffect, useRef, useState } from "react";
import {
    AlertTriangle,
    BarChart3,
    Boxes,
    Building2,
    Download,
    ImagePlus,
    Package,
    Plus,
    Tag,
    Trash2,
    Upload,
    Users,
    X,
} from "lucide-react";
import api from "../api/axiosInstance";
import { useStore } from "../context/useStore";
import { formatMoney } from "../utils/billing";
import { Navbar } from "./Navbar";

const VALID_TRANSITIONS = {
    Pending: ["Confirmed", "Processing", "Cancelled"],
    Confirmed: ["Processing", "Shipped", "Cancelled"],
    Processing: ["Shipped", "Cancelled"],
    Shipped: ["Out for Delivery", "Delivered"],
    "Out for Delivery": ["Delivered"],
    Delivered: ["Return Requested"],
    "Return Requested": ["Refunded", "Delivered"],
    Cancelled: ["Refunded"],
    Refunded: [],
};

const EMPTY_PRODUCT = {
    name: "",
    brand: "",
    brandId: "",
    category: "Men",
    tag: "New Arrival",
    price: "",
    originalPrice: "",
    gstRate: "12",
    hsnCode: "6203",
    stock: "25",
    sizes: "S, M, L, XL",
    colors: "Obsidian, Ivory",
    image: "",
    description: "",
    trending: false,
    newArrival: true,
    bestseller: false,
    recommended: false,
};

const EMPTY_COUPON = {
    code: "",
    description: "",
    discountType: "percentage",
    discountValue: "10",
    minOrderAmount: "1000",
    maxDiscount: "500",
    expiresAt: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
    usageLimit: "100",
};

export function AdminPage() {
    const { user, products, refreshProducts, showToast } = useStore();
    const [tab, setTab] = useState("overview");
    const [analytics, setAnalytics] = useState(null);
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [inventoryLogs, setInventoryLogs] = useState([]);
    const [coupons, setCoupons] = useState([]);
    const [adminProfile, setAdminProfile] = useState(null);
    const [companies, setCompanies] = useState([]);
    const [newCompanyName, setNewCompanyName] = useState("");
    const [newCompanyDesc, setNewCompanyDesc] = useState("");
    const [companyLogoFile, setCompanyLogoFile] = useState(null);
    const [companyLogoPreview, setCompanyLogoPreview] = useState("");
    const [savingCompany, setSavingCompany] = useState(false);
    const [companyFilter, setCompanyFilter] = useState("All");

    const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const [uploadProgress, setUploadProgress] = useState(0);
    const [productError, setProductError] = useState("");
    const [savingProduct, setSavingProduct] = useState(false);
    const [editingProductId, setEditingProductId] = useState(null);
    const [couponForm, setCouponForm] = useState(EMPTY_COUPON);
    const fileInputRef = useRef(null);
    const companyLogoRef = useRef(null);

    useEffect(() => {
        return () => {
            if (imagePreview && imagePreview.startsWith("blob:")) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    useEffect(() => {
        return () => {
            if (companyLogoPreview && companyLogoPreview.startsWith("blob:")) {
                URL.revokeObjectURL(companyLogoPreview);
            }
        };
    }, [companyLogoPreview]);

    const handleSelectImageFile = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
            "image/avif",
        ];
        if (!allowedTypes.includes(file.type)) {
            setProductError(
                "Please choose a JPG, PNG, WEBP, or AVIF image file."
            );
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setProductError("Image file size must be 5 MB or smaller.");
            return;
        }

        if (imagePreview && imagePreview.startsWith("blob:")) {
            URL.revokeObjectURL(imagePreview);
        }

        setProductError("");
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const clearSelectedImage = () => {
        if (imagePreview && imagePreview.startsWith("blob:")) {
            URL.revokeObjectURL(imagePreview);
        }
        setImageFile(null);
        setImagePreview("");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const loadAll = async () => {
        try {
            const [aRes, uRes, oRes, iRes, cRes, pRes, coRes] = await Promise.all([
                api.get("/admin/analytics"),
                api.get("/getuser"),
                api.get("/orders"),
                api.get("/admin/inventory"),
                api.get("/coupons"),
                api.get("/admin/profile"),
                api.get("/companies"),
            ]);
            setAnalytics(aRes.data?.data || null);
            setUsers(uRes.data?.data || []);
            setOrders(oRes.data?.data || []);
            setInventoryLogs(iRes.data?.data || []);
            setCoupons(cRes.data?.data || []);
            setAdminProfile(pRes.data?.data || null);
            setCompanies(coRes.data?.data || []);
        } catch (err) {
            showToast(
                err.response?.data?.message || "Failed to load admin console",
                "error"
            );
        }
    };

    useEffect(() => {
        let active = true;
        Promise.all([
            api.get("/admin/analytics"),
            api.get("/getuser"),
            api.get("/orders"),
            api.get("/admin/inventory"),
            api.get("/coupons"),
            api.get("/admin/profile"),
            api.get("/companies"),
        ])
            .then(([aRes, uRes, oRes, iRes, cRes, pRes, coRes]) => {
                if (!active) return;
                setAnalytics(aRes.data?.data || null);
                setUsers(uRes.data?.data || []);
                setOrders(oRes.data?.data || []);
                setInventoryLogs(iRes.data?.data || []);
                setCoupons(cRes.data?.data || []);
                setAdminProfile(pRes.data?.data || null);
                setCompanies(coRes.data?.data || []);
            })
            .catch(() => {});

        return () => {
            active = false;
        };
    }, []);

    const handleSaveProduct = async (e) => {
        e.preventDefault();
        setProductError("");
        setUploadProgress(0);

        const trimmedName = productForm.name.trim();
        const numericPrice = Number(productForm.price);

        if (!trimmedName || !Number.isFinite(numericPrice) || numericPrice <= 0) {
            setProductError("Enter a valid product name and positive price.");
            return;
        }

        if (!editingProductId && !imageFile) {
            setProductError("Please upload a product image from your device.");
            return;
        }

        const resolvedBrand =
            productForm.brand.trim() ||
            companies[0]?.name ||
            adminProfile?.company ||
            "Situn Collation";
        const formData = new FormData();
        formData.append("name", trimmedName);
        formData.append("brand", resolvedBrand);
        formData.append("company", resolvedBrand);
        if (productForm.brandId) {
            formData.append("brandId", productForm.brandId);
        }
        formData.append("category", productForm.category);
        formData.append("tag", productForm.tag.trim() || "New Arrival");
        formData.append("price", String(numericPrice));
        formData.append(
            "originalPrice",
            String(
                Number(productForm.originalPrice) > numericPrice
                    ? Number(productForm.originalPrice)
                    : numericPrice
            )
        );
        formData.append(
            "gstRate",
            String(productForm.gstRate === "" ? 12 : Number(productForm.gstRate))
        );
        formData.append("hsnCode", productForm.hsnCode.trim() || "6203");
        formData.append(
            "stock",
            String(
                productForm.stock === ""
                    ? 25
                    : Math.max(0, Number(productForm.stock))
            )
        );
        formData.append(
            "sizes",
            JSON.stringify(
                productForm.sizes
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
            )
        );
        formData.append(
            "colors",
            JSON.stringify(
                productForm.colors
                    .split(",")
                    .map((c) => c.trim())
                    .filter(Boolean)
            )
        );
        formData.append("description", productForm.description.trim());
        formData.append(
            "featuredFlags",
            JSON.stringify({
                trending: productForm.trending,
                newArrival: productForm.newArrival,
                bestseller: productForm.bestseller,
                recommended: productForm.recommended,
            })
        );

        if (imageFile) {
            formData.append("image", imageFile);
        }

        const requestConfig = {
            onUploadProgress: (evt) => {
                if (!evt.total) return;
                setUploadProgress(
                    Math.min(100, Math.round((evt.loaded / evt.total) * 100))
                );
            },
        };

        try {
            setSavingProduct(true);
            if (editingProductId) {
                await api.put(
                    `/products/${editingProductId}`,
                    formData,
                    requestConfig
                );
                showToast("Product updated in PostgreSQL & Cloudinary");
            } else {
                await api.post("/products", formData, requestConfig);
                showToast("Product uploaded to Cloudinary & saved");
            }
            setProductForm(EMPTY_PRODUCT);
            clearSelectedImage();
            setEditingProductId(null);
            await Promise.all([refreshProducts(), loadAll()]);
        } catch (err) {
            const msg = err.response?.data?.message || "Could not save product";
            setProductError(msg);
            showToast(msg, "error");
        } finally {
            setSavingProduct(false);
            setUploadProgress(0);
        }
    };

    const handleDeleteProduct = async (id) => {
        try {
            await api.delete(`/products/${id}`);
            await Promise.all([refreshProducts(), loadAll()]);
            showToast("Product deleted");
        } catch (err) {
            showToast(err.response?.data?.message || "Delete failed", "error");
        }
    };

    const handleQuickStock = async (product, delta) => {
        const nextStock = Math.max(0, (product.stock || 0) + delta);
        await api.put(`/products/${product.id || product._id}`, {
            stock: nextStock,
        });
        await Promise.all([refreshProducts(), loadAll()]);
    };

    const handleOrderStatus = async (orderId, status) => {
        try {
            await api.patch(`/admin/orders/${orderId}/status`, { status });
            await loadAll();
            showToast(`Order marked ${status}`);
        } catch (err) {
            showToast(
                err.response?.data?.message || "Invalid status transition",
                "error"
            );
        }
    };

    const handleToggleRole = async (targetUser) => {
        const nextRole = targetUser.role === "admin" ? "user" : "admin";
        try {
            await api.patch(
                `/admin/users/${targetUser.id || targetUser._id}/role`,
                { role: nextRole }
            );
            await loadAll();
            showToast(`Updated role to ${nextRole}`);
        } catch (err) {
            showToast(err.response?.data?.message || "Failed", "error");
        }
    };

    const handleToggleStatus = async (targetUser) => {
        const nextStatus =
            targetUser.status === "suspended" ? "active" : "suspended";
        try {
            await api.patch(
                `/admin/users/${targetUser.id || targetUser._id}/status`,
                { status: nextStatus }
            );
            await loadAll();
            showToast(`Account ${nextStatus}`);
        } catch (err) {
            showToast(err.response?.data?.message || "Failed", "error");
        }
    };

    const handleCreateCoupon = async (e) => {
        e.preventDefault();
        try {
            await api.post("/coupons", couponForm);
            setCouponForm(EMPTY_COUPON);
            await loadAll();
            showToast("Coupon created");
        } catch (err) {
            showToast(
                err.response?.data?.message || "Could not create coupon",
                "error"
            );
        }
    };

    const handleAddCompany = async (e) => {
        e.preventDefault();
        const trimmed = newCompanyName.trim();
        if (!trimmed) return;

        const formData = new FormData();
        formData.append("name", trimmed);
        formData.append("description", newCompanyDesc.trim());
        if (companyLogoFile) {
            formData.append("image", companyLogoFile);
        }

        try {
            setSavingCompany(true);
            const res = await api.post("/companies", formData);
            const createdCompany = res.data?.data;
            setNewCompanyName("");
            setNewCompanyDesc("");
            if (companyLogoPreview && companyLogoPreview.startsWith("blob:")) {
                URL.revokeObjectURL(companyLogoPreview);
            }
            setCompanyLogoFile(null);
            setCompanyLogoPreview("");
            if (companyLogoRef.current) companyLogoRef.current.value = "";

            await loadAll();
            if (createdCompany) {
                setProductForm((f) => ({
                    ...f,
                    brand: createdCompany.name,
                    brandId: createdCompany.id || "",
                }));
                setCompanyFilter(createdCompany.name);
            }
            showToast(`Company "${trimmed}" added — ready to add products`);
        } catch (err) {
            showToast(
                err.response?.data?.message || "Could not add company",
                "error"
            );
        } finally {
            setSavingCompany(false);
        }
    };

    const handleDeleteCompany = async (company) => {
        try {
            await api.delete(`/companies/${company.id}`);
            if (companyFilter === company.name) setCompanyFilter("All");
            if (productForm.brandId === company.id) {
                setProductForm((f) => ({ ...f, brand: "", brandId: "" }));
            }
            await Promise.all([loadAll(), refreshProducts()]);
            showToast(`Removed company "${company.name}"`);
        } catch (err) {
            showToast(
                err.response?.data?.message || "Could not delete company",
                "error"
            );
        }
    };

    const handleDownloadPdf = async (order) => {
        const res = await api.get(
            `/orders/${order.id || order._id}/invoice.pdf`,
            { responseType: "blob" }
        );
        const url = window.URL.createObjectURL(new Blob([res.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `${order.invoiceNumber}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
    };

    const maxRev = Math.max(
        1,
        ...(analytics?.monthlyRevenue || []).map((m) => m.revenue)
    );

    return (
        <div className="min-h-screen text-[#F8F6F2]">
            <Navbar />

            <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-end">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A1A1AA]">
                            Enterprise Console •{" "}
                            {adminProfile?.company || "Situn Collation"}
                        </p>
                        <h1 className="mt-1 text-3xl font-semibold">
                            Admin Dashboard ({user?.name})
                        </h1>
                    </div>

                    <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.04] p-1.5">
                        {[
                            { id: "overview", label: "Overview", Icon: BarChart3 },
                            { id: "products", label: "Products", Icon: Boxes },
                            { id: "inventory", label: "Inventory", Icon: AlertTriangle },
                            { id: "orders", label: "Orders", Icon: Package },
                            { id: "customers", label: "Customers", Icon: Users },
                            { id: "promotions", label: "Coupons & Reviews", Icon: Tag },
                        ].map(({ id, label, Icon }) => (
                            <button
                                key={id}
                                type="button"
                                onClick={() => setTab(id)}
                                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                    tab === id
                                        ? "aura-gradient-accent text-[#07070A]"
                                        : "text-[#A1A1AA] hover:text-[#F8F6F2]"
                                }`}
                            >
                                <Icon className="h-3.5 w-3.5" />
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Top Metrics */}
                <section className="grid grid-cols-2 gap-4 lg:grid-cols-6">
                    {[
                        {
                            label: "Revenue",
                            value: formatMoney(analytics?.totalRevenue || 0),
                        },
                        {
                            label: "GST Collected",
                            value: formatMoney(analytics?.totalGst || 0),
                        },
                        {
                            label: "Total Orders",
                            value: analytics?.totalOrders ?? orders.length,
                        },
                        {
                            label: "Pending / Active",
                            value: analytics?.pendingOrders ?? 0,
                        },
                        {
                            label: "Completed",
                            value: analytics?.completedOrders ?? 0,
                        },
                        {
                            label: "Customers / Products",
                            value: `${analytics?.totalCustomers ?? users.length} / ${analytics?.totalProducts ?? products.length}`,
                        },
                    ].map((stat) => (
                        <div key={stat.label} className="aura-card rounded-xl p-4">
                            <p className="text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
                                {stat.label}
                            </p>
                            <p className="mt-1.5 text-xl font-semibold text-[#F8F6F2]">
                                {stat.value}
                            </p>
                        </div>
                    ))}
                </section>

                {tab === "overview" && (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <section className="aura-card rounded-xl p-6 lg:col-span-7">
                            <h2 className="text-base font-semibold">
                                Monthly Revenue
                            </h2>
                            <div className="mt-6 flex h-52 items-end gap-4 border-b border-white/[0.08] pb-2">
                                {(analytics?.monthlyRevenue || []).length === 0 ? (
                                    <p className="m-auto text-xs text-[#A1A1AA]">
                                        Revenue bars appear after orders are
                                        placed.
                                    </p>
                                ) : (
                                    analytics.monthlyRevenue.map((m) => (
                                        <div
                                            key={m.month}
                                            className="flex flex-1 flex-col items-center gap-2"
                                        >
                                            <span className="text-[11px] font-medium">
                                                {formatMoney(m.revenue)}
                                            </span>
                                            <div
                                                style={{
                                                    height: `${Math.max(12, Math.round((m.revenue / maxRev) * 140))}px`,
                                                }}
                                                className="w-full max-w-14 rounded-t bg-[#F8F6F2]"
                                            />
                                            <span className="text-xs text-[#A1A1AA]">
                                                {m.month}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>

                        <section className="aura-card space-y-4 rounded-xl p-6 lg:col-span-5">
                            <h2 className="text-base font-semibold">
                                Low Stock Alerts (≤ 5)
                            </h2>
                            {(analytics?.lowStockProducts || []).length === 0 ? (
                                <p className="text-xs text-[#A1A1AA]">
                                    All active products are well stocked.
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {analytics.lowStockProducts.map((p) => (
                                        <div
                                            key={p.id || p._id}
                                            className="flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/15 px-3 py-2 text-xs"
                                        >
                                            <span className="font-medium text-amber-200">
                                                {p.name} ({p.category})
                                            </span>
                                            <span className="font-semibold text-amber-300">
                                                {p.stock} left
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <h3 className="pt-2 text-sm font-semibold">
                                Recent Transactions
                            </h3>
                            <div className="max-h-48 space-y-2 overflow-y-auto">
                                {(analytics?.recentTransactions || []).map((tx) => (
                                    <div
                                        key={tx.id || tx._id}
                                        className="flex items-center justify-between rounded border border-white/[0.08] px-3 py-2 text-xs"
                                    >
                                        <div>
                                            <p className="font-medium">
                                                {tx.order?.orderNumber || "Order"} •{" "}
                                                {tx.gateway}
                                            </p>
                                            <p className="text-[#A1A1AA]">
                                                {tx.user?.email} • {tx.status}
                                            </p>
                                        </div>
                                        <span className="font-semibold">
                                            {formatMoney(tx.amount)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                )}

                {tab === "products" && (
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                        <div className="space-y-6 lg:col-span-4">
                            <div className="aura-card space-y-4 rounded-xl p-5">
                                <div className="flex items-center justify-between">
                                    <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                                        <Building2 className="h-4 w-4 text-[#E2B887]" />
                                        Companies ({companies.length})
                                    </h2>
                                </div>

                                <form
                                    onSubmit={handleAddCompany}
                                    className="space-y-2.5 border-b border-white/[0.08] pb-4"
                                >
                                    <input
                                        placeholder="New Company Name (e.g. Fabindia Studio)"
                                        value={newCompanyName}
                                        onChange={(e) =>
                                            setNewCompanyName(e.target.value)
                                        }
                                        required
                                        className="aura-input"
                                    />
                                    <input
                                        placeholder="Tagline / Description (optional)"
                                        value={newCompanyDesc}
                                        onChange={(e) =>
                                            setNewCompanyDesc(e.target.value)
                                        }
                                        className="aura-input"
                                    />
                                    <input
                                        ref={companyLogoRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,image/avif"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (!file) return;
                                            if (
                                                companyLogoPreview &&
                                                companyLogoPreview.startsWith(
                                                    "blob:"
                                                )
                                            ) {
                                                URL.revokeObjectURL(
                                                    companyLogoPreview
                                                );
                                            }
                                            setCompanyLogoFile(file);
                                            setCompanyLogoPreview(
                                                URL.createObjectURL(file)
                                            );
                                        }}
                                        className="hidden"
                                    />
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                companyLogoRef.current?.click()
                                            }
                                            className="aura-btn-secondary flex-1 cursor-pointer py-1.5 text-xs"
                                        >
                                            {companyLogoFile
                                                ? `Logo: ${companyLogoFile.name}`
                                                : "Upload Logo (optional)"}
                                        </button>
                                        {companyLogoPreview && (
                                            <img
                                                src={companyLogoPreview}
                                                alt="Company logo preview"
                                                className="h-8 w-8 rounded-full border border-white/[0.08] object-cover"
                                            />
                                        )}
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={savingCompany}
                                        className="aura-btn-primary w-full cursor-pointer py-2 text-xs disabled:opacity-50"
                                    >
                                        {savingCompany
                                            ? "Adding Company..."
                                            : "Add Company"}
                                    </button>
                                </form>

                                <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                                    {companies.map((c) => (
                                        <div
                                            key={c.id}
                                            className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs transition ${
                                                productForm.brand === c.name
                                                    ? "border-[#E2B887] bg-[#E2B887]/10"
                                                    : "border-white/[0.08] bg-white/[0.04]"
                                            }`}
                                        >
                                            <div className="flex min-w-0 items-center gap-2">
                                                {c.logo ? (
                                                    <img
                                                        src={c.logo}
                                                        alt={c.name}
                                                        className="h-7 w-7 shrink-0 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E2B887]/40 bg-[#0B0B10] text-[10px] font-bold text-[#E2B887]">
                                                        {c.name
                                                            .slice(0, 2)
                                                            .toUpperCase()}
                                                    </span>
                                                )}
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-[#F8F6F2]">
                                                        {c.name}
                                                    </p>
                                                    <p className="text-[10px] text-[#A1A1AA]">
                                                        {c.productCount ?? 0}{" "}
                                                        product(s)
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setProductForm((f) => ({
                                                            ...f,
                                                            brand: c.name,
                                                            brandId: c.id,
                                                        }));
                                                        setCompanyFilter(
                                                            c.name
                                                        );
                                                    }}
                                                    className="cursor-pointer rounded aura-gradient-accent px-2 py-1 text-[10px] font-semibold text-[#07070A] hover:bg-[#E2B887]"
                                                >
                                                    + Product
                                                </button>
                                                <button
                                                    type="button"
                                                    aria-label={`Delete ${c.name}`}
                                                    onClick={() =>
                                                        handleDeleteCompany(c)
                                                    }
                                                    className="cursor-pointer rounded p-1 text-[#A1A1AA] hover:text-rose-400"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <form
                                onSubmit={handleSaveProduct}
                                className="aura-card space-y-3 rounded-xl p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                                        <Plus className="h-4 w-4" />
                                        {editingProductId
                                            ? "Edit Product"
                                            : "Add Product"}
                                    </h2>
                                    {editingProductId && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingProductId(null);
                                                setProductForm(EMPTY_PRODUCT);
                                                clearSelectedImage();
                                                setProductError("");
                                            }}
                                            className="cursor-pointer text-xs text-[#A1A1AA]"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>

                                {productError && (
                                    <div className="rounded-lg border border-rose-500/30 bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-400">
                                        {productError}
                                    </div>
                                )}

                                <input
                                    placeholder="Product Name"
                                    value={productForm.name}
                                    onChange={(e) =>
                                        setProductForm((f) => ({
                                            ...f,
                                            name: e.target.value,
                                        }))
                                    }
                                    required
                                    className="aura-input"
                                />
                                <div>
                                    <label className="mb-1 block text-[11px] font-medium text-[#A1A1AA]">
                                        Company / Brand
                                    </label>
                                    <select
                                        value={productForm.brand}
                                        onChange={(e) => {
                                            const selectedName = e.target.value;
                                            const matched = companies.find(
                                                (c) => c.name === selectedName
                                            );
                                            setProductForm((f) => ({
                                                ...f,
                                                brand: selectedName,
                                                brandId: matched?.id || "",
                                            }));
                                        }}
                                        required
                                        className="aura-input"
                                    >
                                        <option value="">
                                            Select Company...
                                        </option>
                                        {companies.map((c) => (
                                            <option key={c.id} value={c.name}>
                                                {c.name} ({c.productCount ?? 0})
                                            </option>
                                        ))}
                                        {productForm.brand &&
                                            !companies.some(
                                                (c) =>
                                                    c.name === productForm.brand
                                            ) && (
                                                <option
                                                    value={productForm.brand}
                                                >
                                                    {productForm.brand}
                                                </option>
                                            )}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <select
                                        value={productForm.category}
                                        onChange={(e) =>
                                            setProductForm((f) => ({
                                                ...f,
                                                category: e.target.value,
                                            }))
                                        }
                                        className="aura-input"
                                    >
                                        <option value="Men">Men</option>
                                        <option value="Women">Women</option>
                                        <option value="Kids">Kids</option>
                                        <option value="Footwear">Footwear</option>
                                        <option value="Accessories">
                                            Accessories
                                        </option>
                                    </select>
                                    <input
                                        placeholder="Badge Tag"
                                        value={productForm.tag}
                                        onChange={(e) =>
                                            setProductForm((f) => ({
                                                ...f,
                                                tag: e.target.value,
                                            }))
                                        }
                                        className="aura-input"
                                    />
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    <div>
                                        <label className="mb-1 block text-[11px] text-[#A1A1AA]">
                                            Price (INR)
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            step="0.01"
                                            placeholder="1999"
                                            value={productForm.price}
                                            onChange={(e) =>
                                                setProductForm((f) => ({
                                                    ...f,
                                                    price: e.target.value,
                                                }))
                                            }
                                            required
                                            className="aura-input"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-[11px] text-[#A1A1AA]">
                                            MRP (INR)
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            placeholder="2499"
                                            value={productForm.originalPrice}
                                            onChange={(e) =>
                                                setProductForm((f) => ({
                                                    ...f,
                                                    originalPrice: e.target.value,
                                                }))
                                            }
                                            className="aura-input"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-[11px] text-[#A1A1AA]">
                                            Stock Qty
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            placeholder="25"
                                            value={productForm.stock}
                                            onChange={(e) =>
                                                setProductForm((f) => ({
                                                    ...f,
                                                    stock: e.target.value,
                                                }))
                                            }
                                            className="aura-input"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="mb-1 block text-[11px] text-[#A1A1AA]">
                                            GST Slab
                                        </label>
                                        <select
                                            value={productForm.gstRate}
                                            onChange={(e) =>
                                                setProductForm((f) => ({
                                                    ...f,
                                                    gstRate: e.target.value,
                                                }))
                                            }
                                            className="aura-input"
                                        >
                                            <option value="0">0% GST</option>
                                            <option value="5">5% GST</option>
                                            <option value="12">12% GST</option>
                                            <option value="18">18% GST</option>
                                            <option value="28">28% GST</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-[11px] text-[#A1A1AA]">
                                            HSN Code
                                        </label>
                                        <input
                                            placeholder="6203"
                                            value={productForm.hsnCode}
                                            onChange={(e) =>
                                                setProductForm((f) => ({
                                                    ...f,
                                                    hsnCode: e.target.value,
                                                }))
                                            }
                                            className="aura-input"
                                        />
                                    </div>
                                </div>
                                <input
                                    placeholder="Sizes (comma separated)"
                                    value={productForm.sizes}
                                    onChange={(e) =>
                                        setProductForm((f) => ({
                                            ...f,
                                            sizes: e.target.value,
                                        }))
                                    }
                                    className="aura-input"
                                />
                                <input
                                    placeholder="Colours (comma separated)"
                                    value={productForm.colors}
                                    onChange={(e) =>
                                        setProductForm((f) => ({
                                            ...f,
                                            colors: e.target.value,
                                        }))
                                    }
                                    className="aura-input"
                                />
                                <div className="space-y-2">
                                    <label className="block text-[11px] font-medium text-[#A1A1AA]">
                                        Product Image (Direct Cloudinary Upload)
                                    </label>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,image/avif"
                                        onChange={handleSelectImageFile}
                                        className="hidden"
                                    />

                                    {(imagePreview || productForm.image) && (
                                        <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.04] p-2">
                                            <img
                                                src={
                                                    imagePreview ||
                                                    productForm.image
                                                }
                                                alt="Product preview"
                                                className="h-40 w-full rounded-lg object-cover object-top"
                                            />
                                            <div className="mt-2 flex items-center justify-between gap-2 px-1 text-[11px] text-[#A1A1AA]">
                                                <span className="truncate font-medium text-[#F8F6F2]">
                                                    {imageFile
                                                        ? `${imageFile.name} (${Math.round(
                                                              imageFile.size / 1024
                                                          )} KB)`
                                                        : "Current Cloudinary / catalog image"}
                                                </span>
                                                {imageFile && (
                                                    <button
                                                        type="button"
                                                        onClick={clearSelectedImage}
                                                        aria-label="Remove selected image"
                                                        className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/[0.04] text-rose-400 shadow-xs"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#E2B887]/60 bg-white/[0.04] px-4 py-3 text-xs font-semibold text-[#E2B887] transition hover:border-[#E2B887] hover:bg-[#E2B887]/10"
                                    >
                                        {imagePreview || productForm.image ? (
                                            <>
                                                <Upload className="h-4 w-4" />
                                                <span>
                                                    {editingProductId
                                                        ? "Replace Image from Computer"
                                                        : "Change Selected Image"}
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <ImagePlus className="h-4 w-4" />
                                                <span>
                                                    Upload Image from Computer
                                                </span>
                                            </>
                                        )}
                                    </button>
                                    <p className="text-[10px] text-[#A1A1AA]">
                                        Supports JPG, PNG, WEBP, AVIF up to 5 MB.
                                    </p>

                                    {savingProduct && uploadProgress > 0 && (
                                        <div className="space-y-1">
                                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                                                <div
                                                    className="aura-gradient-accent h-full transition-all duration-200"
                                                    style={{
                                                        width: `${uploadProgress}%`,
                                                    }}
                                                />
                                            </div>
                                            <p className="text-[11px] font-medium text-[#E2B887]">
                                                Uploading image... {uploadProgress}%
                                            </p>
                                        </div>
                                    )}
                                </div>
                                <textarea
                                    rows={2}
                                    placeholder="Description"
                                    value={productForm.description}
                                    onChange={(e) =>
                                        setProductForm((f) => ({
                                            ...f,
                                            description: e.target.value,
                                        }))
                                    }
                                    className="aura-input"
                                />
                                <button
                                    type="submit"
                                    disabled={savingProduct}
                                    className="aura-btn-accent w-full cursor-pointer py-2.5 text-sm disabled:opacity-50"
                                >
                                    {savingProduct
                                        ? "Uploading & Saving..."
                                        : editingProductId
                                          ? "Update Product"
                                          : "Upload & Add Product"}
                                </button>
                            </form>
                        </div>

                        <div className="aura-card space-y-4 rounded-xl p-6 lg:col-span-8">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
                                <h2 className="text-base font-semibold">
                                    {companyFilter === "All"
                                        ? `All Products (${products.length})`
                                        : `${companyFilter} Products (${
                                              products.filter(
                                                  (p) =>
                                                      (p.brand || p.company) ===
                                                      companyFilter
                                              ).length
                                          })`}
                                </h2>
                                <div className="flex flex-wrap gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => setCompanyFilter("All")}
                                        className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                                            companyFilter === "All"
                                                ? "border-[#F8F6F2] aura-gradient-accent text-[#07070A]"
                                                : "border-white/[0.08] bg-white/[0.04] text-[#A1A1AA]"
                                        }`}
                                    >
                                        All ({products.length})
                                    </button>
                                    {companies.map((c) => (
                                        <button
                                            key={c.id}
                                            type="button"
                                            onClick={() =>
                                                setCompanyFilter(c.name)
                                            }
                                            className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                                                companyFilter === c.name
                                                    ? "border-[#E2B887] aura-gradient-accent text-[#07070A]"
                                                    : "border-white/[0.08] bg-white/[0.04] text-[#A1A1AA]"
                                            }`}
                                        >
                                            {c.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-3">
                                {products.filter(
                                    (p) =>
                                        companyFilter === "All" ||
                                        (p.brand || p.company) === companyFilter
                                ).length === 0 && (
                                    <div className="rounded-xl border border-dashed border-white/[0.08] p-8 text-center text-xs text-[#A1A1AA]">
                                        No products found for{" "}
                                        {companyFilter === "All"
                                            ? "your store"
                                            : companyFilter}
                                        . Upload a product using the form on the
                                        left.
                                    </div>
                                )}
                                {products
                                    .filter(
                                        (p) =>
                                            companyFilter === "All" ||
                                            (p.brand || p.company) ===
                                                companyFilter
                                    )
                                    .map((p) => {
                                    const pid = p.id || p._id;
                                    return (
                                        <div
                                            key={pid}
                                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.08] p-3"
                                        >
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={p.image}
                                                    alt={p.name}
                                                    className="h-14 w-12 rounded object-cover"
                                                />
                                                <div>
                                                    <p className="text-sm font-semibold">
                                                        {p.name}{" "}
                                                        <span className="text-xs font-normal text-[#A1A1AA]">
                                                            • {p.brand || p.company}
                                                        </span>
                                                    </p>
                                                    <p className="text-xs text-[#A1A1AA]">
                                                        {p.category} •{" "}
                                                        {formatMoney(p.price)} •
                                                        GST {p.gstRate}% • Stock{" "}
                                                        {p.stock}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        clearSelectedImage();
                                                        setProductError("");
                                                        setEditingProductId(pid);
                                                        setProductForm({
                                                            name: p.name,
                                                            brand:
                                                                p.brand ||
                                                                p.company ||
                                                                "",
                                                            brandId:
                                                                p.brandId || "",
                                                            category: p.category,
                                                            tag: p.tag || "",
                                                            price: String(p.price),
                                                            originalPrice: String(
                                                                p.originalPrice ||
                                                                    p.price
                                                            ),
                                                            gstRate: String(
                                                                p.gstRate ?? 12
                                                            ),
                                                            hsnCode:
                                                                p.hsnCode ||
                                                                "6203",
                                                            stock: String(
                                                                p.stock ?? 0
                                                            ),
                                                            sizes: (
                                                                p.sizes || []
                                                            ).join(", "),
                                                            colors: (
                                                                p.colors || []
                                                            ).join(", "),
                                                            image: p.image,
                                                            description:
                                                                p.description ||
                                                                "",
                                                            trending: Boolean(
                                                                p.featuredFlags
                                                                    ?.trending
                                                            ),
                                                            newArrival: Boolean(
                                                                p.featuredFlags
                                                                    ?.newArrival
                                                            ),
                                                            bestseller: Boolean(
                                                                p.featuredFlags
                                                                    ?.bestseller
                                                            ),
                                                            recommended: Boolean(
                                                                p.featuredFlags
                                                                    ?.recommended
                                                            ),
                                                        });
                                                    }}
                                                    className="aura-btn-secondary cursor-pointer px-3 py-1.5 text-xs"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDeleteProduct(pid)
                                                    }
                                                    className="aura-btn-secondary cursor-pointer px-2.5 py-1.5 text-rose-400"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {tab === "inventory" && (
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                        <section className="aura-card space-y-3 rounded-xl p-6">
                            <h2 className="text-base font-semibold">
                                Stock Controls
                            </h2>
                            {products.map((p) => (
                                <div
                                    key={p.id || p._id}
                                    className="flex items-center justify-between rounded-lg border border-white/[0.08] px-3 py-2 text-xs"
                                >
                                    <div>
                                        <p className="font-semibold">{p.name}</p>
                                        <p className="text-[#A1A1AA]">
                                            SKU {p.sku} • Stock: {p.stock}
                                        </p>
                                    </div>
                                    <div className="flex gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleQuickStock(p, -1)
                                            }
                                            className="aura-btn-secondary cursor-pointer px-2.5 py-1"
                                        >
                                            -1
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleQuickStock(p, 5)
                                            }
                                            className="aura-btn-primary cursor-pointer px-2.5 py-1"
                                        >
                                            +5 Restock
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </section>

                        <section className="aura-card space-y-3 rounded-xl p-6">
                            <h2 className="text-base font-semibold">
                                Inventory Audit Log
                            </h2>
                            <div className="max-h-96 space-y-2 overflow-y-auto">
                                {inventoryLogs.map((log) => (
                                    <div
                                        key={log.id || log._id}
                                        className="flex items-center justify-between rounded border border-white/[0.08] px-3 py-2 text-xs"
                                    >
                                        <div>
                                            <p className="font-medium">
                                                {log.product?.name || "Product"}{" "}
                                                ({log.reason})
                                            </p>
                                            <p className="text-[#A1A1AA]">
                                                {log.previousStock} →{" "}
                                                {log.newStock} •{" "}
                                                {new Date(
                                                    log.createdAt
                                                ).toLocaleString()}
                                            </p>
                                        </div>
                                        <span
                                            className={`font-semibold ${
                                                log.change >= 0
                                                    ? "text-emerald-400"
                                                    : "text-rose-400"
                                            }`}
                                        >
                                            {log.change >= 0
                                                ? `+${log.change}`
                                                : log.change}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                )}

                {tab === "orders" && (
                    <section className="aura-card space-y-4 rounded-xl p-6">
                        <h2 className="text-base font-semibold">
                            All Orders &amp; Status Transitions ({orders.length})
                        </h2>
                        <div className="space-y-3">
                            {orders.map((o) => {
                                const oid = o.id || o._id;
                                const nextChoices =
                                    VALID_TRANSITIONS[o.status] || [];
                                return (
                                    <div
                                        key={oid}
                                        className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-white/[0.08] p-4 text-xs"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold">
                                                {o.orderNumber} •{" "}
                                                {o.invoiceNumber}
                                            </p>
                                            <p className="text-[#A1A1AA]">
                                                {o.customer?.fullName} (
                                                {o.customer?.email}) •{" "}
                                                {formatMoney(o.grandTotal)} (GST{" "}
                                                {formatMoney(o.gstAmount)}) •{" "}
                                                <strong>{o.status}</strong>
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDownloadPdf(o)
                                                }
                                                className="aura-btn-secondary inline-flex cursor-pointer items-center gap-1 px-2.5 py-1.5"
                                            >
                                                <Download className="h-3.5 w-3.5" />
                                                PDF
                                            </button>
                                            {nextChoices.map((nextStatus) => (
                                                <button
                                                    key={nextStatus}
                                                    type="button"
                                                    onClick={() =>
                                                        handleOrderStatus(
                                                            oid,
                                                            nextStatus
                                                        )
                                                    }
                                                    className="aura-btn-primary cursor-pointer px-2.5 py-1.5"
                                                >
                                                    Mark {nextStatus}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                {tab === "customers" && (
                    <section className="aura-card space-y-3 rounded-xl p-6">
                        <h2 className="text-base font-semibold">
                            All Customers &amp; Admins ({users.length})
                        </h2>
                        {users.map((u) => {
                            const uid = u.id || u._id;
                            return (
                                <div
                                    key={uid}
                                    className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-white/[0.08] p-4 text-xs"
                                >
                                    <div>
                                        <p className="text-sm font-semibold">
                                            {u.name}{" "}
                                            <span className="ml-1 rounded bg-[#14141A] px-2 py-0.5 text-[10px] uppercase">
                                                {u.role}
                                            </span>
                                            {u.status === "suspended" && (
                                                <span className="ml-1 rounded bg-rose-500/15 px-2 py-0.5 text-[10px] text-rose-400">
                                                    Suspended
                                                </span>
                                            )}
                                        </p>
                                        <p className="text-[#A1A1AA]">
                                            {u.email} • {u.phone || "No phone"}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            disabled={uid === user?.id}
                                            onClick={() => handleToggleRole(u)}
                                            className="aura-btn-secondary cursor-pointer px-3 py-1.5 disabled:opacity-45"
                                        >
                                            {u.role === "admin"
                                                ? "Set User"
                                                : "Make Admin"}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={uid === user?.id}
                                            onClick={() =>
                                                handleToggleStatus(u)
                                            }
                                            className="aura-btn-secondary cursor-pointer px-3 py-1.5 text-rose-400 disabled:opacity-45"
                                        >
                                            {u.status === "suspended"
                                                ? "Activate"
                                                : "Suspend"}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </section>
                )}

                {tab === "promotions" && (
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                        <section className="aura-card space-y-4 rounded-xl p-6">
                            <h2 className="text-base font-semibold">
                                Create Coupon
                            </h2>
                            <form
                                onSubmit={handleCreateCoupon}
                                className="space-y-3"
                            >
                                <input
                                    placeholder="CODE (e.g. WINTER15)"
                                    value={couponForm.code}
                                    onChange={(e) =>
                                        setCouponForm((c) => ({
                                            ...c,
                                            code: e.target.value.toUpperCase(),
                                        }))
                                    }
                                    required
                                    className="aura-input"
                                />
                                <input
                                    placeholder="Description"
                                    value={couponForm.description}
                                    onChange={(e) =>
                                        setCouponForm((c) => ({
                                            ...c,
                                            description: e.target.value,
                                        }))
                                    }
                                    className="aura-input"
                                />
                                <div className="grid grid-cols-3 gap-2">
                                    <select
                                        value={couponForm.discountType}
                                        onChange={(e) =>
                                            setCouponForm((c) => ({
                                                ...c,
                                                discountType: e.target.value,
                                            }))
                                        }
                                        className="aura-input"
                                    >
                                        <option value="percentage">
                                            Percent %
                                        </option>
                                        <option value="fixed">Fixed INR</option>
                                    </select>
                                    <input
                                        type="number"
                                        placeholder="Value"
                                        value={couponForm.discountValue}
                                        onChange={(e) =>
                                            setCouponForm((c) => ({
                                                ...c,
                                                discountValue: e.target.value,
                                            }))
                                        }
                                        required
                                        className="aura-input"
                                    />
                                    <input
                                        type="number"
                                        placeholder="Min Order"
                                        value={couponForm.minOrderAmount}
                                        onChange={(e) =>
                                            setCouponForm((c) => ({
                                                ...c,
                                                minOrderAmount: e.target.value,
                                            }))
                                        }
                                        className="aura-input"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <input
                                        type="date"
                                        value={couponForm.expiresAt}
                                        onChange={(e) =>
                                            setCouponForm((c) => ({
                                                ...c,
                                                expiresAt: e.target.value,
                                            }))
                                        }
                                        required
                                        className="aura-input"
                                    />
                                    <input
                                        type="number"
                                        placeholder="Usage Limit"
                                        value={couponForm.usageLimit}
                                        onChange={(e) =>
                                            setCouponForm((c) => ({
                                                ...c,
                                                usageLimit: e.target.value,
                                            }))
                                        }
                                        className="aura-input"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="aura-btn-primary w-full cursor-pointer py-2.5 text-sm"
                                >
                                    Create Coupon
                                </button>
                            </form>

                            <div className="space-y-2 pt-3">
                                {coupons.map((cp) => (
                                    <div
                                        key={cp.id || cp._id}
                                        className="flex items-center justify-between rounded border border-white/[0.08] px-3 py-2 text-xs"
                                    >
                                        <div>
                                            <p className="font-semibold">
                                                {cp.code} (
                                                {cp.isActive
                                                    ? "Active"
                                                    : "Inactive"}
                                                )
                                            </p>
                                            <p className="text-[#A1A1AA]">
                                                Used {cp.usedCount}/
                                                {cp.usageLimit}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                await api.patch(
                                                    `/coupons/${cp.id || cp._id}/toggle`
                                                );
                                                await loadAll();
                                            }}
                                            className="aura-btn-secondary cursor-pointer px-2.5 py-1"
                                        >
                                            Toggle
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="aura-card space-y-3 rounded-xl p-6">
                            <h2 className="text-base font-semibold">
                                Review Moderation
                            </h2>
                            {(analytics?.reviews || []).length === 0 ? (
                                <p className="text-xs text-[#A1A1AA]">
                                    No customer reviews yet.
                                </p>
                            ) : (
                                analytics.reviews.map((rev) => (
                                    <div
                                        key={rev.id || rev._id}
                                        className="flex items-start justify-between gap-3 rounded border border-white/[0.08] p-3 text-xs"
                                    >
                                        <div>
                                            <p className="font-semibold">
                                                {rev.product?.name} — ★
                                                {rev.rating} ({rev.status})
                                            </p>
                                            <p className="text-[#A1A1AA]">
                                                {rev.user?.name}: {rev.comment}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                await api.patch(
                                                    `/admin/reviews/${rev.id || rev._id}`,
                                                    {
                                                        status:
                                                            rev.status ===
                                                            "approved"
                                                                ? "hidden"
                                                                : "approved",
                                                    }
                                                );
                                                await loadAll();
                                            }}
                                            className="aura-btn-secondary shrink-0 cursor-pointer px-2.5 py-1"
                                        >
                                            {rev.status === "approved"
                                                ? "Hide"
                                                : "Approve"}
                                        </button>
                                    </div>
                                ))
                            )}
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
}

export default AdminPage;
