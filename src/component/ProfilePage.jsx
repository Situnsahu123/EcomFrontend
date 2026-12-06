import { useState } from "react";
import { Bell, MapPin, Plus, Trash2 } from "lucide-react";
import api from "../api/axiosInstance";
import { useStore } from "../context/useStore";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

const EMPTY_ADDR = {
    label: "Home",
    fullName: "",
    phone: "",
    street: "",
    city: "",
    state: "Maharashtra",
    postalCode: "",
    isDefault: false,
};

export default function ProfilePage() {
    const { user, notifications, updateUserLocal, showToast, dispatch } =
        useStore();

    const [profileForm, setProfileForm] = useState({
        name: user?.name || "",
        phone: user?.phone || "",
        avatar: user?.avatar || "",
    });
    const [pwForm, setPwForm] = useState({
        currentPassword: "",
        newPassword: "",
    });
    const [addrForm, setAddrForm] = useState(EMPTY_ADDR);
    const [editingAddrId, setEditingAddrId] = useState(null);

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        try {
            const res = await api.put("/me", profileForm);
            updateUserLocal(res.data?.user);
            showToast("Profile updated");
        } catch (err) {
            showToast(err.response?.data?.message || "Update failed", "error");
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        try {
            await api.put("/me/password", pwForm);
            setPwForm({ currentPassword: "", newPassword: "" });
            showToast("Password changed successfully");
        } catch (err) {
            showToast(
                err.response?.data?.message || "Could not change password",
                "error"
            );
        }
    };

    const handleSaveAddress = async (e) => {
        e.preventDefault();
        try {
            const res = editingAddrId
                ? await api.put(`/me/addresses/${editingAddrId}`, addrForm)
                : await api.post("/me/addresses", addrForm);
            updateUserLocal({ ...user, addresses: res.data?.data || [] });
            setAddrForm(EMPTY_ADDR);
            setEditingAddrId(null);
            showToast(editingAddrId ? "Address updated" : "Address added");
        } catch (err) {
            showToast(
                err.response?.data?.message || "Could not save address",
                "error"
            );
        }
    };

    const handleDeleteAddress = async (addressId) => {
        try {
            const res = await api.delete(`/me/addresses/${addressId}`);
            updateUserLocal({ ...user, addresses: res.data?.data || [] });
            showToast("Address removed");
        } catch (err) {
            showToast(err.response?.data?.message || "Delete failed", "error");
        }
    };

    const handleSetDefault = async (addressId) => {
        try {
            const res = await api.put(`/me/addresses/${addressId}`, {
                isDefault: true,
            });
            updateUserLocal({ ...user, addresses: res.data?.data || [] });
            showToast("Default address updated");
        } catch (err) {
            showToast(err.response?.data?.message || "Failed", "error");
        }
    };

    const handleMarkRead = async () => {
        await api.patch("/me/notifications/read").catch(() => {});
        dispatch({
            type: "SET_NOTIFICATIONS",
            payload: notifications.map((n) => ({ ...n, read: true })),
        });
    };

    const addresses = user?.addresses || [];

    return (
        <div className="min-h-screen text-[#F8F6F2]">
            <Navbar />

            <main className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
                <div className="border-b border-white/[0.08] pb-5">
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A1A1AA]">
                        Client Settings
                    </p>
                    <h1 className="mt-1 text-3xl font-semibold">
                        Profile &amp; Saved Addresses
                    </h1>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-5">
                        <form
                            onSubmit={handleSaveProfile}
                            className="aura-card space-y-4 rounded-xl p-6"
                        >
                            <h2 className="text-base font-semibold">
                                Personal Information
                            </h2>
                            <input
                                value={profileForm.name}
                                onChange={(e) =>
                                    setProfileForm((p) => ({
                                        ...p,
                                        name: e.target.value,
                                    }))
                                }
                                placeholder="Full Name"
                                required
                                className="aura-input"
                            />
                            <input
                                value={profileForm.phone}
                                onChange={(e) =>
                                    setProfileForm((p) => ({
                                        ...p,
                                        phone: e.target.value,
                                    }))
                                }
                                placeholder="Phone Number"
                                className="aura-input"
                            />
                            <input
                                value={profileForm.avatar}
                                onChange={(e) =>
                                    setProfileForm((p) => ({
                                        ...p,
                                        avatar: e.target.value,
                                    }))
                                }
                                placeholder="Profile Picture URL (optional)"
                                className="aura-input"
                            />
                            <button
                                type="submit"
                                className="aura-btn-primary w-full cursor-pointer py-2.5 text-sm"
                            >
                                Save Profile
                            </button>
                        </form>

                        <form
                            onSubmit={handleChangePassword}
                            className="aura-card space-y-4 rounded-xl p-6"
                        >
                            <h2 className="text-base font-semibold">
                                Change Password
                            </h2>
                            <input
                                type="password"
                                value={pwForm.currentPassword}
                                onChange={(e) =>
                                    setPwForm((p) => ({
                                        ...p,
                                        currentPassword: e.target.value,
                                    }))
                                }
                                placeholder="Current Password"
                                required
                                className="aura-input"
                            />
                            <input
                                type="password"
                                minLength={6}
                                value={pwForm.newPassword}
                                onChange={(e) =>
                                    setPwForm((p) => ({
                                        ...p,
                                        newPassword: e.target.value,
                                    }))
                                }
                                placeholder="New Password (min 6 chars)"
                                required
                                className="aura-input"
                            />
                            <button
                                type="submit"
                                className="aura-btn-secondary w-full cursor-pointer py-2.5 text-sm"
                            >
                                Update Password
                            </button>
                        </form>

                        <section className="aura-card space-y-3 rounded-xl p-6">
                            <div className="flex items-center justify-between">
                                <h2 className="flex items-center gap-2 text-base font-semibold">
                                    <Bell className="h-4 w-4" />
                                    Notifications
                                </h2>
                                {notifications.some((n) => !n.read) && (
                                    <button
                                        type="button"
                                        onClick={handleMarkRead}
                                        className="cursor-pointer text-xs font-medium text-[#A1A1AA] hover:text-[#F8F6F2]"
                                    >
                                        Mark all read
                                    </button>
                                )}
                            </div>
                            {notifications.length === 0 ? (
                                <p className="text-xs text-[#A1A1AA]">
                                    No notifications yet.
                                </p>
                            ) : (
                                <div className="max-h-60 space-y-2 overflow-y-auto">
                                    {notifications.map((n) => (
                                        <div
                                            key={n.id || n._id}
                                            className={`rounded-lg border p-3 text-xs ${
                                                n.read
                                                    ? "border-white/[0.08] bg-white/[0.04]"
                                                    : "border-[#F8F6F2] bg-white/[0.04]"
                                            }`}
                                        >
                                            <p className="font-semibold text-[#F8F6F2]">
                                                {n.title}
                                            </p>
                                            <p className="mt-0.5 text-[#A1A1AA]">
                                                {n.message}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>

                    <div className="space-y-6 lg:col-span-7">
                        <form
                            onSubmit={handleSaveAddress}
                            className="aura-card space-y-4 rounded-xl p-6"
                        >
                            <div className="flex items-center justify-between">
                                <h2 className="flex items-center gap-2 text-base font-semibold">
                                    <Plus className="h-4 w-4" />
                                    {editingAddrId
                                        ? "Edit Address"
                                        : "Add New Delivery Address"}
                                </h2>
                                {editingAddrId && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingAddrId(null);
                                            setAddrForm(EMPTY_ADDR);
                                        }}
                                        className="cursor-pointer text-xs text-[#A1A1AA]"
                                    >
                                        Cancel Edit
                                    </button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <input
                                    value={addrForm.label}
                                    onChange={(e) =>
                                        setAddrForm((a) => ({
                                            ...a,
                                            label: e.target.value,
                                        }))
                                    }
                                    placeholder="Label (Home / Work)"
                                    className="aura-input"
                                />
                                <input
                                    value={addrForm.fullName}
                                    onChange={(e) =>
                                        setAddrForm((a) => ({
                                            ...a,
                                            fullName: e.target.value,
                                        }))
                                    }
                                    placeholder="Recipient Name"
                                    required
                                    className="aura-input"
                                />
                                <input
                                    value={addrForm.phone}
                                    onChange={(e) =>
                                        setAddrForm((a) => ({
                                            ...a,
                                            phone: e.target.value,
                                        }))
                                    }
                                    placeholder="Phone Number"
                                    required
                                    className="aura-input"
                                />
                            </div>

                            <input
                                value={addrForm.street}
                                onChange={(e) =>
                                    setAddrForm((a) => ({
                                        ...a,
                                        street: e.target.value,
                                    }))
                                }
                                placeholder="Street / Apartment / Landmark"
                                required
                                className="aura-input"
                            />

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <input
                                    value={addrForm.city}
                                    onChange={(e) =>
                                        setAddrForm((a) => ({
                                            ...a,
                                            city: e.target.value,
                                        }))
                                    }
                                    placeholder="City"
                                    required
                                    className="aura-input"
                                />
                                <input
                                    value={addrForm.state}
                                    onChange={(e) =>
                                        setAddrForm((a) => ({
                                            ...a,
                                            state: e.target.value,
                                        }))
                                    }
                                    placeholder="State"
                                    required
                                    className="aura-input"
                                />
                                <input
                                    value={addrForm.postalCode}
                                    onChange={(e) =>
                                        setAddrForm((a) => ({
                                            ...a,
                                            postalCode: e.target.value,
                                        }))
                                    }
                                    placeholder="PIN Code"
                                    required
                                    className="aura-input"
                                />
                            </div>

                            <label className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                                <input
                                    type="checkbox"
                                    checked={addrForm.isDefault}
                                    onChange={(e) =>
                                        setAddrForm((a) => ({
                                            ...a,
                                            isDefault: e.target.checked,
                                        }))
                                    }
                                />
                                Set as default address
                            </label>

                            <button
                                type="submit"
                                className="aura-btn-primary cursor-pointer px-5 py-2.5 text-sm"
                            >
                                {editingAddrId ? "Update Address" : "Save Address"}
                            </button>
                        </form>

                        <section className="space-y-3">
                            <h2 className="text-base font-semibold">
                                Saved Addresses ({addresses.length})
                            </h2>
                            {addresses.length === 0 ? (
                                <div className="aura-card rounded-xl p-6 text-sm text-[#A1A1AA]">
                                    No saved addresses yet. Add one above for
                                    faster checkout.
                                </div>
                            ) : (
                                addresses.map((addr) => (
                                    <div
                                        key={addr._id}
                                        className="aura-card flex flex-wrap items-start justify-between gap-4 rounded-xl p-5"
                                    >
                                        <div className="space-y-1 text-sm">
                                            <div className="flex items-center gap-2">
                                                <MapPin className="h-4 w-4 text-[#A1A1AA]" />
                                                <span className="font-semibold">
                                                    {addr.label} — {addr.fullName}
                                                </span>
                                                {addr.isDefault && (
                                                    <span className="rounded-full aura-gradient-accent px-2 py-0.5 text-[10px] font-bold text-[#07070A]">
                                                        Default
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-[#A1A1AA]">
                                                {addr.street}, {addr.city},{" "}
                                                {addr.state} - {addr.postalCode}
                                            </p>
                                            <p className="text-xs text-[#A1A1AA]">
                                                Phone: {addr.phone}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2 text-xs">
                                            {!addr.isDefault && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleSetDefault(addr._id)
                                                    }
                                                    className="aura-btn-secondary cursor-pointer px-2.5 py-1.5"
                                                >
                                                    Make Default
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingAddrId(addr._id);
                                                    setAddrForm({
                                                        label: addr.label,
                                                        fullName: addr.fullName,
                                                        phone: addr.phone,
                                                        street: addr.street,
                                                        city: addr.city,
                                                        state: addr.state,
                                                        postalCode:
                                                            addr.postalCode,
                                                        isDefault: addr.isDefault,
                                                    });
                                                }}
                                                className="aura-btn-secondary cursor-pointer px-2.5 py-1.5"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteAddress(addr._id)
                                                }
                                                className="cursor-pointer p-1.5 text-rose-400"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </section>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
