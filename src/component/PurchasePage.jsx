import { useMemo, useState } from "react";
import { Check, CreditCard, Download, Printer, ShieldCheck, Tag } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api/axiosInstance";
import { useStore } from "../context/useStore";
import { calculateBill, formatMoney, SHIPPING_OPTIONS } from "../utils/billing";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

const STEPS = [
    "Contact",
    "Address",
    "Shipping",
    "Payment & Review",
    "Confirmation",
];

function loadRazorpayScript() {
    return new Promise((resolve) => {
        if (window.Razorpay) {
            resolve(true);
            return;
        }
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
}

export function PurchasePage() {
    const {
        user,
        cart,
        coupon,
        applyCouponCode,
        removeCouponCode,
        showToast,
        dispatch,
    } = useStore();

    const defaultAddr = useMemo(
        () =>
            (user?.addresses || []).find((a) => a.isDefault) ||
            user?.addresses?.[0] ||
            null,
        [user]
    );

    const [step, setStep] = useState(1);
    const [customer, setCustomer] = useState({
        fullName: defaultAddr?.fullName || user?.name || "",
        email: user?.email || "",
        phone: defaultAddr?.phone || user?.phone || "",
        customerGstin: "",
        address: defaultAddr?.street || "",
        city: defaultAddr?.city || "",
        state: defaultAddr?.state || "Maharashtra",
        postalCode: defaultAddr?.postalCode || "",
        paymentMethod: "Razorpay",
    });
    const [shippingMethod, setShippingMethod] = useState("standard");
    const [couponInput, setCouponInput] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [pendingRazorpay, setPendingRazorpay] = useState(null);
    const [confirmedOrder, setConfirmedOrder] = useState(null);

    const liveBill = useMemo(
        () =>
            calculateBill(cart, {
                customerState: customer.state,
                shippingMethod,
                coupon,
            }),
        [cart, customer.state, shippingMethod, coupon]
    );

    const handleChange = (e) => {
        setCustomer((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const selectSavedAddress = (addr) => {
        setCustomer((prev) => ({
            ...prev,
            fullName: addr.fullName,
            phone: addr.phone,
            address: addr.street,
            city: addr.city,
            state: addr.state,
            postalCode: addr.postalCode,
        }));
    };

    const handleApplyCoupon = async (e) => {
        e.preventDefault();
        if (!couponInput.trim()) return;
        try {
            setError("");
            await applyCouponCode(couponInput.trim(), liveBill.subtotal);
            setCouponInput("");
        } catch (err) {
            setError(err.response?.data?.message || "Invalid coupon code");
        }
    };

    const handleDownloadPdf = async (order) => {
        try {
            const res = await api.get(`/orders/${order.id || order._id}/invoice.pdf`, {
                responseType: "blob",
            });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `${order.invoiceNumber}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch {
            showToast("Failed to download PDF invoice", "error");
        }
    };

    const handlePlaceOrder = async () => {
        if (cart.length === 0) return;
        try {
            setError("");
            setSubmitting(true);

            const orderRes = await api.post("/orders", {
                customer,
                shippingMethod,
                couponCode: coupon?.code || null,
                items: cart,
            });
            const order = orderRes.data?.data;

            if (customer.paymentMethod === "Cash on Delivery") {
                dispatch({ type: "ADD_ORDER", payload: order });
                setConfirmedOrder(order);
                setStep(5);
                showToast(`Order ${order.orderNumber} confirmed`);
                return;
            }

            const rzpRes = await api.post("/payments/razorpay/order", {
                orderId: order.id || order._id,
            });
            const rzpData = rzpRes.data?.data;

            if (rzpData.mode === "razorpay_test") {
                const loaded = await loadRazorpayScript();
                if (!loaded) {
                    setError("Razorpay Checkout script failed to load.");
                    return;
                }
                const options = {
                    key: rzpData.keyId,
                    amount: rzpData.amount,
                    currency: rzpData.currency,
                    name: "Situn Collation",
                    description: `Order ${order.orderNumber}`,
                    order_id: rzpData.razorpayOrderId,
                    prefill: rzpData.customer,
                    handler: async (paymentResponse) => {
                        const verifyRes = await api.post(
                            "/payments/razorpay/verify",
                            {
                                orderId: order.id || order._id,
                                ...paymentResponse,
                            }
                        );
                        const verifiedOrder = verifyRes.data?.data?.order;
                        dispatch({ type: "ADD_ORDER", payload: verifiedOrder });
                        setConfirmedOrder(verifiedOrder);
                        setStep(5);
                    },
                };
                const rzp = new window.Razorpay(options);
                rzp.open();
                return;
            }

            setPendingRazorpay({ order, rzpData });
        } catch (err) {
            setError(
                err.response?.data?.message || "Could not initialize checkout"
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleSimulatedPayment = async (outcome) => {
        if (!pendingRazorpay) return;
        const { order, rzpData } = pendingRazorpay;
        try {
            setSubmitting(true);
            setError("");
            const simRes = await api.post("/payments/razorpay/simulate-test", {
                orderId: order.id || order._id,
                razorpayOrderId: rzpData.razorpayOrderId,
                outcome,
            });

            if (outcome !== "success") {
                setPendingRazorpay(null);
                setError(
                    simRes.data?.message || `Payment ${outcome}. Try again.`
                );
                return;
            }

            const verifyRes = await api.post(
                "/payments/razorpay/verify",
                simRes.data.data
            );
            const verifiedOrder = verifyRes.data?.data?.order;
            dispatch({ type: "ADD_ORDER", payload: verifiedOrder });
            setPendingRazorpay(null);
            setConfirmedOrder(verifiedOrder);
            setStep(5);
            showToast("Payment verified & GST invoice ready");
        } catch (err) {
            setError(
                err.response?.data?.message || "Payment verification failed"
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen text-[#F8F6F2]">
            <Navbar />

            <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
                <div className="print:hidden">
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A1A1AA]">
                        Secure Checkout
                    </p>
                    <h1 className="mt-1 text-3xl font-semibold">
                        Checkout &amp; GST Tax Invoice
                    </h1>

                    {/* Progress Indicator */}
                    <div className="mt-6 flex flex-wrap gap-2">
                        {STEPS.map((label, idx) => {
                            const sNum = idx + 1;
                            const active = step === sNum;
                            const done = step > sNum;
                            return (
                                <div
                                    key={label}
                                    className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                                        active
                                            ? "border-[#F8F6F2] aura-gradient-accent text-[#07070A]"
                                            : done
                                              ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                                              : "border-white/[0.08] bg-white/[0.04] text-[#A1A1AA]"
                                    }`}
                                >
                                    <span>
                                        {done ? <Check className="h-3.5 w-3.5" /> : sNum}
                                    </span>
                                    <span>{label}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {error && (
                    <div className="rounded-lg border border-rose-500/30 bg-rose-500/15 px-4 py-3 text-sm text-rose-400 print:hidden">
                        {error}
                    </div>
                )}

                {step === 5 && confirmedOrder ? (
                    <section className="aura-card rounded-2xl p-6 sm:p-8 print:border-none print:shadow-none">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
                            <div>
                                <span className="inline-block rounded bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400">
                                    TAX INVOICE • {confirmedOrder.paymentStatus}
                                </span>
                                <h2 className="mt-2 text-2xl font-semibold">
                                    {confirmedOrder.invoiceNumber}
                                </h2>
                                <p className="text-xs text-[#A1A1AA]">
                                    Order {confirmedOrder.orderNumber} • Issued{" "}
                                    {new Date(
                                        confirmedOrder.createdAt
                                    ).toLocaleString()}
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2 print:hidden">
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleDownloadPdf(confirmedOrder)
                                    }
                                    className="aura-btn-primary inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-xs"
                                >
                                    <Download className="h-3.5 w-3.5" />
                                    Download PDF Invoice
                                </button>
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="aura-btn-secondary inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-xs"
                                >
                                    <Printer className="h-3.5 w-3.5" />
                                    Print
                                </button>
                                <Link
                                    to="/orders"
                                    className="aura-btn-secondary px-4 py-2 text-xs"
                                >
                                    Track Order
                                </Link>
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                            <div className="rounded-xl bg-white/[0.04] p-4">
                                <p className="text-xs font-semibold uppercase text-[#A1A1AA]">
                                    Billed &amp; Shipped To
                                </p>
                                <p className="mt-1 font-semibold">
                                    {confirmedOrder.customer.fullName}
                                </p>
                                <p className="text-xs text-[#A1A1AA]">
                                    {confirmedOrder.customer.email} •{" "}
                                    {confirmedOrder.customer.phone}
                                </p>
                                <p className="mt-1 text-xs text-[#A1A1AA]">
                                    {confirmedOrder.customer.address},{" "}
                                    {confirmedOrder.customer.city},{" "}
                                    {confirmedOrder.customer.state} -{" "}
                                    {confirmedOrder.customer.postalCode}
                                </p>
                                {confirmedOrder.customer.customerGstin && (
                                    <p className="mt-1 text-xs font-medium">
                                        Customer GSTIN:{" "}
                                        {confirmedOrder.customer.customerGstin}
                                    </p>
                                )}
                            </div>
                            <div className="rounded-xl bg-white/[0.04] p-4">
                                <p className="text-xs font-semibold uppercase text-[#A1A1AA]">
                                    Seller Details
                                </p>
                                <p className="mt-1 font-semibold">
                                    {confirmedOrder.seller?.name}
                                </p>
                                <p className="text-xs text-[#A1A1AA]">
                                    {confirmedOrder.seller?.address}
                                </p>
                                <p className="mt-1 text-xs font-medium">
                                    GSTIN: {confirmedOrder.seller?.gstin} • Tax:{" "}
                                    {confirmedOrder.taxType}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-white/[0.08] text-xs uppercase text-[#A1A1AA]">
                                    <tr>
                                        <th className="py-2 pr-4">Item</th>
                                        <th className="px-3 py-2">HSN</th>
                                        <th className="px-3 py-2">Qty</th>
                                        <th className="px-3 py-2">Rate</th>
                                        <th className="px-3 py-2">Taxable</th>
                                        <th className="px-3 py-2">GST</th>
                                        <th className="py-2 pl-3 text-right">
                                            Total
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.08]">
                                    {confirmedOrder.items.map((item, idx) => (
                                        <tr key={`${item.name}-${idx}`}>
                                            <td className="py-3 pr-4">
                                                <p className="font-medium">
                                                    {item.name}
                                                </p>
                                                <p className="text-xs text-[#A1A1AA]">
                                                    {item.size} • {item.color}
                                                </p>
                                            </td>
                                            <td className="px-3 py-3 text-xs text-[#A1A1AA]">
                                                {item.hsnCode}
                                            </td>
                                            <td className="px-3 py-3">{item.qty}</td>
                                            <td className="px-3 py-3">
                                                {formatMoney(item.price)}
                                            </td>
                                            <td className="px-3 py-3">
                                                {formatMoney(item.taxableAmount)}
                                            </td>
                                            <td className="px-3 py-3 text-xs">
                                                {item.gstRate}% (
                                                {formatMoney(item.lineGst)})
                                            </td>
                                            <td className="py-3 pl-3 text-right font-semibold">
                                                {formatMoney(item.lineTotal)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-6 ml-auto max-w-xs space-y-1.5 rounded-xl bg-white/[0.04] p-4 text-sm">
                            <div className="flex justify-between text-xs text-[#A1A1AA]">
                                <span>Subtotal</span>
                                <span>{formatMoney(confirmedOrder.subtotal)}</span>
                            </div>
                            {confirmedOrder.discountAmount > 0 && (
                                <div className="flex justify-between text-xs text-emerald-400">
                                    <span>Discount ({confirmedOrder.couponCode})</span>
                                    <span>
                                        -{formatMoney(confirmedOrder.discountAmount)}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between text-xs text-[#A1A1AA]">
                                <span>Taxable Value</span>
                                <span>
                                    {formatMoney(confirmedOrder.taxableTotal)}
                                </span>
                            </div>
                            {confirmedOrder.taxType === "IGST" ? (
                                <div className="flex justify-between text-xs text-[#A1A1AA]">
                                    <span>IGST</span>
                                    <span>{formatMoney(confirmedOrder.igst)}</span>
                                </div>
                            ) : (
                                <>
                                    <div className="flex justify-between text-xs text-[#A1A1AA]">
                                        <span>CGST</span>
                                        <span>
                                            {formatMoney(confirmedOrder.cgst)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-xs text-[#A1A1AA]">
                                        <span>SGST</span>
                                        <span>
                                            {formatMoney(confirmedOrder.sgst)}
                                        </span>
                                    </div>
                                </>
                            )}
                            <div className="flex justify-between text-xs text-[#A1A1AA]">
                                <span>Delivery</span>
                                <span>
                                    {confirmedOrder.shippingFee === 0
                                        ? "Free"
                                        : formatMoney(confirmedOrder.shippingFee)}
                                </span>
                            </div>
                            <div className="flex justify-between border-t border-white/[0.08] pt-2 text-base font-semibold">
                                <span>Grand Total</span>
                                <span>
                                    {formatMoney(confirmedOrder.grandTotal)}
                                </span>
                            </div>
                        </div>
                    </section>
                ) : cart.length === 0 ? (
                    <div className="aura-card rounded-2xl p-12 text-center">
                        <p className="text-base font-medium">
                            Your bag is empty
                        </p>
                        <Link
                            to="/shop"
                            className="aura-btn-primary mt-4 inline-block px-5 py-2.5 text-sm"
                        >
                            Return to Shop
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                        <div className="aura-card space-y-6 rounded-2xl p-6 lg:col-span-8">
                            {step === 1 && (
                                <div className="space-y-4">
                                    <h2 className="text-lg font-semibold">
                                        1. Contact Information
                                    </h2>
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <input
                                            name="fullName"
                                            value={customer.fullName}
                                            onChange={handleChange}
                                            placeholder="Full Name"
                                            required
                                            className="aura-input"
                                        />
                                        <input
                                            name="email"
                                            type="email"
                                            value={customer.email}
                                            onChange={handleChange}
                                            placeholder="Email Address"
                                            required
                                            className="aura-input"
                                        />
                                        <input
                                            name="phone"
                                            value={customer.phone}
                                            onChange={handleChange}
                                            placeholder="Phone Number"
                                            required
                                            className="aura-input"
                                        />
                                        <input
                                            name="customerGstin"
                                            value={customer.customerGstin}
                                            onChange={handleChange}
                                            placeholder="Customer GSTIN (optional)"
                                            className="aura-input"
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (
                                                !customer.fullName ||
                                                !customer.email ||
                                                !customer.phone
                                            ) {
                                                setError(
                                                    "Please enter name, email, and phone."
                                                );
                                                return;
                                            }
                                            setError("");
                                            setStep(2);
                                        }}
                                        className="aura-btn-primary cursor-pointer px-6 py-2.5 text-sm"
                                    >
                                        Continue to Address
                                    </button>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="space-y-4">
                                    <h2 className="text-lg font-semibold">
                                        2. Delivery Address
                                    </h2>
                                    {(user?.addresses || []).length > 0 && (
                                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                            {user.addresses.map((addr) => (
                                                <button
                                                    key={addr._id}
                                                    type="button"
                                                    onClick={() =>
                                                        selectSavedAddress(addr)
                                                    }
                                                    className="cursor-pointer rounded-lg border border-white/[0.08] p-3 text-left text-xs hover:border-[#F8F6F2]"
                                                >
                                                    <p className="font-semibold">
                                                        {addr.label} —{" "}
                                                        {addr.fullName}
                                                    </p>
                                                    <p className="text-[#A1A1AA]">
                                                        {addr.street},{" "}
                                                        {addr.city}, {addr.state}{" "}
                                                        - {addr.postalCode}
                                                    </p>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    <input
                                        name="address"
                                        value={customer.address}
                                        onChange={handleChange}
                                        placeholder="Street / Apartment"
                                        required
                                        className="aura-input"
                                    />
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                        <input
                                            name="city"
                                            value={customer.city}
                                            onChange={handleChange}
                                            placeholder="City"
                                            required
                                            className="aura-input"
                                        />
                                        <input
                                            name="state"
                                            value={customer.state}
                                            onChange={handleChange}
                                            placeholder="State (Maharashtra = CGST+SGST, other = IGST)"
                                            required
                                            className="aura-input"
                                        />
                                        <input
                                            name="postalCode"
                                            value={customer.postalCode}
                                            onChange={handleChange}
                                            placeholder="PIN Code"
                                            required
                                            className="aura-input"
                                        />
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setStep(1)}
                                            className="aura-btn-secondary cursor-pointer px-5 py-2.5 text-sm"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (
                                                    !customer.address ||
                                                    !customer.city ||
                                                    !customer.state ||
                                                    !customer.postalCode
                                                ) {
                                                    setError(
                                                        "Complete all delivery address fields."
                                                    );
                                                    return;
                                                }
                                                setError("");
                                                setStep(3);
                                            }}
                                            className="aura-btn-primary cursor-pointer px-6 py-2.5 text-sm"
                                        >
                                            Continue to Shipping
                                        </button>
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="space-y-4">
                                    <h2 className="text-lg font-semibold">
                                        3. Shipping Method
                                    </h2>
                                    <div className="space-y-3">
                                        {SHIPPING_OPTIONS.map((opt) => (
                                            <label
                                                key={opt.id}
                                                className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 text-sm ${
                                                    shippingMethod === opt.id
                                                        ? "border-[#F8F6F2] bg-white/[0.04]"
                                                        : "border-white/[0.08]"
                                                }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="radio"
                                                        name="shipping"
                                                        checked={
                                                            shippingMethod ===
                                                            opt.id
                                                        }
                                                        onChange={() =>
                                                            setShippingMethod(
                                                                opt.id
                                                            )
                                                        }
                                                    />
                                                    <div>
                                                        <p className="font-medium">
                                                            {opt.label}
                                                        </p>
                                                        <p className="text-xs text-[#A1A1AA]">
                                                            Free on orders above{" "}
                                                            {formatMoney(
                                                                opt.freeAbove
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="font-semibold">
                                                    {liveBill.taxableTotal >=
                                                    opt.freeAbove
                                                        ? "Free"
                                                        : formatMoney(opt.fee)}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setStep(2)}
                                            className="aura-btn-secondary cursor-pointer px-5 py-2.5 text-sm"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setStep(4)}
                                            className="aura-btn-primary cursor-pointer px-6 py-2.5 text-sm"
                                        >
                                            Review &amp; Payment
                                        </button>
                                    </div>
                                </div>
                            )}

                            {step === 4 && (
                                <div className="space-y-5">
                                    <h2 className="text-lg font-semibold">
                                        4. Payment &amp; Order Review
                                    </h2>
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        {[
                                            {
                                                id: "Razorpay",
                                                title: "Razorpay (UPI / Card / Netbanking)",
                                                desc: "Verified server-side signature check",
                                            },
                                            {
                                                id: "Cash on Delivery",
                                                title: "Cash on Delivery",
                                                desc: "Pay on doorstep delivery",
                                            },
                                        ].map((pm) => (
                                            <label
                                                key={pm.id}
                                                className={`cursor-pointer rounded-xl border p-4 ${
                                                    customer.paymentMethod ===
                                                    pm.id
                                                        ? "border-[#F8F6F2] bg-white/[0.04]"
                                                        : "border-white/[0.08]"
                                                }`}
                                            >
                                                <div className="flex items-center gap-2 font-medium text-sm">
                                                    <input
                                                        type="radio"
                                                        name="paymentMethod"
                                                        value={pm.id}
                                                        checked={
                                                            customer.paymentMethod ===
                                                            pm.id
                                                        }
                                                        onChange={handleChange}
                                                    />
                                                    <CreditCard className="h-4 w-4" />
                                                    <span>{pm.title}</span>
                                                </div>
                                                <p className="mt-1 text-xs text-[#A1A1AA]">
                                                    {pm.desc}
                                                </p>
                                            </label>
                                        ))}
                                    </div>

                                    <div className="rounded-xl bg-white/[0.04] p-4 text-xs text-[#A1A1AA]">
                                        Delivering to{" "}
                                        <strong className="text-[#F8F6F2]">
                                            {customer.fullName}
                                        </strong>
                                        : {customer.address}, {customer.city},{" "}
                                        {customer.state} - {customer.postalCode}
                                    </div>

                                    <div className="flex gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setStep(3)}
                                            className="aura-btn-secondary cursor-pointer px-5 py-2.5 text-sm"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="button"
                                            disabled={submitting}
                                            onClick={handlePlaceOrder}
                                            className="aura-btn-primary inline-flex flex-1 cursor-pointer items-center justify-center gap-2 py-3 text-sm disabled:opacity-50"
                                        >
                                            <ShieldCheck className="h-4 w-4" />
                                            {submitting
                                                ? "Processing..."
                                                : `Pay & Place Order (${formatMoney(liveBill.grandTotal)})`}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <aside className="lg:col-span-4">
                            <div className="aura-card space-y-4 rounded-2xl p-6">
                                <h2 className="text-base font-semibold">
                                    GST Order Summary
                                </h2>

                                <form
                                    onSubmit={handleApplyCoupon}
                                    className="space-y-2"
                                >
                                    <label className="flex items-center gap-1 text-xs font-medium text-[#A1A1AA]">
                                        <Tag className="h-3.5 w-3.5" />
                                        Coupon (WELCOME10 / AURA300)
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            value={couponInput}
                                            onChange={(e) =>
                                                setCouponInput(
                                                    e.target.value.toUpperCase()
                                                )
                                            }
                                            placeholder="Promo code"
                                            className="aura-input flex-1"
                                        />
                                        <button
                                            type="submit"
                                            className="aura-btn-secondary cursor-pointer px-3 text-xs"
                                        >
                                            Apply
                                        </button>
                                    </div>
                                    {coupon && (
                                        <div className="flex justify-between rounded bg-emerald-500/15 px-2.5 py-1 text-xs text-emerald-300">
                                            <span>{coupon.code} applied</span>
                                            <button
                                                type="button"
                                                onClick={removeCouponCode}
                                                className="cursor-pointer underline"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    )}
                                </form>

                                <div className="space-y-2 border-t border-white/[0.08] pt-3 text-xs text-[#A1A1AA]">
                                    <div className="flex justify-between text-sm">
                                        <span>Items ({liveBill.itemCount})</span>
                                        <span className="font-medium text-[#F8F6F2]">
                                            {formatMoney(liveBill.subtotal)}
                                        </span>
                                    </div>
                                    {liveBill.discountAmount > 0 && (
                                        <div className="flex justify-between text-emerald-400">
                                            <span>Discount</span>
                                            <span>
                                                -{formatMoney(liveBill.discountAmount)}
                                            </span>
                                        </div>
                                    )}
                                    <div className="flex justify-between">
                                        <span>Taxable Value</span>
                                        <span>
                                            {formatMoney(liveBill.taxableTotal)}
                                        </span>
                                    </div>
                                    {liveBill.taxType === "IGST" ? (
                                        <div className="flex justify-between">
                                            <span>IGST</span>
                                            <span>{formatMoney(liveBill.igst)}</span>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="flex justify-between">
                                                <span>CGST</span>
                                                <span>
                                                    {formatMoney(liveBill.cgst)}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>SGST</span>
                                                <span>
                                                    {formatMoney(liveBill.sgst)}
                                                </span>
                                            </div>
                                        </>
                                    )}
                                    <div className="flex justify-between">
                                        <span>Delivery</span>
                                        <span>
                                            {liveBill.shippingFee === 0
                                                ? "Free"
                                                : formatMoney(
                                                      liveBill.shippingFee
                                                  )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-t border-white/[0.08] pt-2 text-base font-semibold text-[#F8F6F2]">
                                        <span>Total</span>
                                        <span>
                                            {formatMoney(liveBill.grandTotal)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </div>
                )}
            </main>

            {/* Razorpay Test Simulator Modal when live RAZORPAY_KEY_ID is not yet configured */}
            {pendingRazorpay && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
                    <div className="aura-card w-full max-w-md space-y-4 rounded-2xl p-6">
                        <span className="inline-block rounded bg-[#14141A] px-2.5 py-1 text-xs font-medium text-[#F8F6F2]">
                            Razorpay Test Sandbox Mode
                        </span>
                        <h3 className="text-lg font-semibold">
                            Verify Payment for{" "}
                            {pendingRazorpay.order.orderNumber}
                        </h3>
                        <p className="text-xs text-[#A1A1AA]">
                            Amount:{" "}
                            <strong>
                                {formatMoney(pendingRazorpay.order.grandTotal)}
                            </strong>{" "}
                            • Order ID: {pendingRazorpay.rzpData.razorpayOrderId}
                        </p>
                        <p className="text-xs text-[#A1A1AA]">
                            Configure <code>RAZORPAY_KEY_ID</code> &amp;{" "}
                            <code>RAZORPAY_KEY_SECRET</code> in{" "}
                            <code>backend/.env</code> to launch live Razorpay
                            Checkout. Use the controls below to test backend
                            HMAC signature verification:
                        </p>

                        <div className="space-y-2 pt-2">
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => handleSimulatedPayment("success")}
                                className="aura-btn-primary w-full cursor-pointer py-2.5 text-sm"
                            >
                                Simulate Authorized Payment (Verify HMAC)
                            </button>
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => handleSimulatedPayment("failed")}
                                className="aura-btn-secondary w-full cursor-pointer py-2 text-xs text-rose-400"
                            >
                                Simulate Payment Failure
                            </button>
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() =>
                                    handleSimulatedPayment("cancelled")
                                }
                                className="aura-btn-secondary w-full cursor-pointer py-2 text-xs"
                            >
                                Cancel Payment
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
}

export default PurchasePage;
