export const SELLER_STATE = "Maharashtra";

export const SHIPPING_OPTIONS = [
    {
        id: "standard",
        label: "Standard Delivery (3–5 business days)",
        fee: 99,
        freeAbove: 2499,
    },
    {
        id: "express",
        label: "Express Courier (1–2 business days)",
        fee: 249,
        freeAbove: 7999,
    },
];

export function round2(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function formatMoney(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(round2(amount || 0));
}

export function computeCouponDiscount(subtotal, coupon) {
    if (!coupon || subtotal <= 0) return 0;
    if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) return 0;

    let discount;
    if (coupon.discountType === "percentage") {
        discount = round2((subtotal * Number(coupon.discountValue || 0)) / 100);
        if (coupon.maxDiscount && coupon.maxDiscount > 0) {
            discount = Math.min(discount, Number(coupon.maxDiscount));
        }
    } else {
        discount = round2(Number(coupon.discountValue || 0));
    }
    return Math.min(subtotal, Math.max(0, round2(discount)));
}

export function calculateBill(
    items = [],
    {
        customerState = SELLER_STATE,
        shippingMethod = "standard",
        coupon = null,
    } = {}
) {
    const subtotal = round2(
        items.reduce(
            (sum, item) =>
                sum + (Number(item.price) || 0) * Math.max(1, Number(item.qty) || 1),
            0
        )
    );
    const discountAmount = computeCouponDiscount(subtotal, coupon);
    const isIntraState =
        String(customerState || SELLER_STATE).trim().toLowerCase() ===
        SELLER_STATE.toLowerCase();

    let taxableTotal = 0;
    let cgst = 0;
    let sgst = 0;
    let igst = 0;
    let allocatedDiscount = 0;
    let itemCount = 0;

    items.forEach((item, idx) => {
        const price = Number(item.price) || 0;
        const qty = Math.max(1, Number(item.qty) || 1);
        const gstRate = item.gstRate != null ? Number(item.gstRate) : 12;
        const lineSubtotal = round2(price * qty);
        itemCount += qty;

        let lineDiscount = 0;
        if (discountAmount > 0 && subtotal > 0) {
            if (idx === items.length - 1) {
                lineDiscount = round2(discountAmount - allocatedDiscount);
            } else {
                lineDiscount = round2((lineSubtotal / subtotal) * discountAmount);
                allocatedDiscount = round2(allocatedDiscount + lineDiscount);
            }
        }

        const taxableAmount = Math.max(0, round2(lineSubtotal - lineDiscount));
        const lineGst = round2((taxableAmount * gstRate) / 100);

        taxableTotal = round2(taxableTotal + taxableAmount);
        if (isIntraState) {
            const half = round2(lineGst / 2);
            cgst = round2(cgst + half);
            sgst = round2(sgst + round2(lineGst - half));
        } else {
            igst = round2(igst + lineGst);
        }
    });

    const gstAmount = round2(cgst + sgst + igst);
    const shippingCfg =
        SHIPPING_OPTIONS.find((s) => s.id === shippingMethod) ||
        SHIPPING_OPTIONS[0];
    const shippingFee =
        subtotal === 0 || taxableTotal >= shippingCfg.freeAbove
            ? 0
            : shippingCfg.fee;
    const grandTotal = round2(taxableTotal + gstAmount + shippingFee);

    return {
        itemCount,
        subtotal,
        discountAmount,
        taxableTotal,
        cgst,
        sgst,
        igst,
        gstAmount,
        taxType: isIntraState ? "CGST+SGST" : "IGST",
        shippingMethod: shippingCfg.id,
        shippingFee,
        grandTotal,
    };
}
