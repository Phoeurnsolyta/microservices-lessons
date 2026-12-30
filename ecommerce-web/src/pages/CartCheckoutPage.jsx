import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../lib/api";
import { useCart } from "../store/useCart";
import { useAuth } from "../store/useAuth";
import { getProductMeta } from "../lib/productVisuals";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";
const IAM_PROFILE_URL = import.meta.env.VITE_IAM_URL || "http://localhost:9000";

export function CartCheckoutPage({ accessToken = null }) {
    const { items, updateQuantity, clearCart, total } = useCart();
    const { user, isAuthenticated, loading: authLoading, login } = useAuth();
    const navigate = useNavigate();

    const [customer, setCustomer] = useState(null);
    const [avatarFailed, setAvatarFailed] = useState(false);
    const [street, setStreet] = useState("Street 271");
    const [postalCode, setPostalCode] = useState("12000");
    const [city, setCity] = useState("Phnom Penh");
    const [placing, setPlacing] = useState(false);
    const [error, setError] = useState(null);

    const avatarUrl = user?.sub ? `${IAM_PROFILE_URL}/api/media/avatars/${user.sub}` : null;

    useEffect(() => {
        if (authLoading || !isAuthenticated) return;

        let cancelled = false;
        async function loadProfile() {
            setError(null);

            const iamFallbackCustomer = {
                id: user?.sub || "33333333-3333-3333-3333-333333333301",
                givenName: user?.name || user?.username || "Customer",
                familyName: "",
                email: user?.email || user?.username || "",
                username: user?.username || "",
            };

            try {
                let queryParam = "";
                try {
                    const me = await apiFetch(`${API_BASE}/api/me`, accessToken);
                    queryParam = me.email
                        ? `email=${encodeURIComponent(me.email)}`
                        : `username=${encodeURIComponent(me.user_id || me.username || user?.username || "")}`;
                } catch {
                    queryParam = user?.email
                        ? `email=${encodeURIComponent(user.email)}`
                        : `username=${encodeURIComponent(user?.username || "")}`;
                }

                let list = [];
                if (queryParam) {
                    try {
                        list = await apiFetch(`${API_BASE}/api/customers/query?${queryParam}`, accessToken);
                    } catch {
                        list = [];
                    }
                }

                if (!cancelled) {
                    if (Array.isArray(list) && list.length > 0) {
                        setCustomer(list[0]);
                    } else {
                        setCustomer(iamFallbackCustomer);
                    }
                }
            } catch {
                if (!cancelled) {
                    setCustomer(iamFallbackCustomer);
                }
            }
        }
        loadProfile();
        return () => {
            cancelled = true;
        };
    }, [authLoading, isAuthenticated, user, accessToken]);

    async function handlePlaceOrder(e) {
        e.preventDefault();
        if (items.length === 0) return;
        if (!isAuthenticated) {
            login("/cart");
            return;
        }
        if (!customer) {
            setError("Please wait for your customer profile to load.");
            return;
        }

        setPlacing(true);
        setError(null);
        try {
            const customerId = customer.id?.value || customer.id;
            const businessId = items[0].businessId;

            const orderRes = await apiFetch(`${API_BASE}/api/orders`, accessToken, {
                method: "POST",
                body: JSON.stringify({
                    customerId,
                    businessId,
                    street,
                    postalCode,
                    city,
                    items: items.map((i) => ({
                        productId: i.productId,
                        productName: i.productName,
                        quantity: i.quantity,
                        price: i.price,
                    })),
                }),
            });

            const orderId = orderRes.orderId || orderRes.id;
            clearCart();
            navigate(`/checkout/${orderId}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setPlacing(false);
        }
    }

    return (
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-7 flex items-center justify-center gap-3 text-xs font-bold">
                <span className="rounded-full bg-[#4E6B56] px-3.5 py-1 text-white">1. Bag & Delivery</span>
                <span className="h-px w-8 bg-slate-300" />
                <span className="rounded-full bg-white px-3.5 py-1 text-slate-400 ring-1 ring-slate-200">2. Payment</span>
                <span className="h-px w-8 bg-slate-300" />
                <span className="rounded-full bg-white px-3.5 py-1 text-slate-400 ring-1 ring-slate-200">3. Confirmed</span>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-7">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-bold text-slate-900">Shopping Bag</h2>
                        <Link to="/" className="text-xs font-semibold text-[#4E6B56] hover:underline">
                            + Add more items
                        </Link>
                    </div>

                    {items.length === 0 ? (
                        <div className="py-10 text-center">
                            <p className="text-sm font-semibold text-slate-600">Your bag is empty.</p>
                            <Link
                                to="/"
                                className="mt-4 inline-block rounded-full bg-[#4E6B56] px-5 py-2 text-xs font-bold text-white hover:bg-[#3E5645]"
                            >
                                Browse Catalog
                            </Link>
                        </div>
                    ) : (
                        <>
                            <ul className="divide-y divide-slate-100">
                                {items.map((item) => {
                                    const meta = getProductMeta({ name: item.productName });
                                    return (
                                        <li key={item.productId} className="flex items-center gap-3.5 py-3.5">
                                            <img
                                                src={meta.image}
                                                alt={item.productName}
                                                className="h-14 w-14 shrink-0 rounded-xl bg-[#F8F7F4] object-cover ring-1 ring-slate-200/70"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-bold text-slate-900">
                                                    {item.productName}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    ${item.price.toFixed(2)} each
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2 rounded-xl bg-[#EEF2F6] px-2 py-1 text-xs">
                                                <button
                                                    type="button"
                                                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                                    className="px-1 font-bold text-slate-600 hover:text-slate-900"
                                                >
                                                    −
                                                </button>
                                                <span className="min-w-4 text-center text-xs font-bold text-slate-900">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                                    className="px-1 font-bold text-slate-600 hover:text-slate-900"
                                                >
                                                    +
                                                </button>
                                            </div>
                                            <p className="w-20 text-right text-sm font-bold text-slate-900">
                                                ${(item.price * item.quantity).toFixed(2)}
                                            </p>
                                        </li>
                                    );
                                })}
                            </ul>
                            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs">
                                <div className="flex justify-between text-slate-500">
                                    <span>Delivery</span>
                                    <span className="font-semibold text-[#4E6B56]">Free</span>
                                </div>
                                <div className="flex justify-between text-base font-bold text-slate-900">
                                    <span>Total</span>
                                    <span>${total.toFixed(2)}</span>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="md:col-span-5">
                    {!authLoading && !isAuthenticated ? (
                        <div className="rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
                            <div className="mx-auto mb-3.5 flex h-14 w-14 items-center justify-center rounded-full bg-[#EBF3EE] text-[#4E6B56] shadow-inner">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.1}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                            </div>
                            <h2 className="text-base font-bold text-slate-900">Sign In to Checkout</h2>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                                Log in with your ISTAD account to place your order and pay via Bakong KHQR or Stripe.
                            </p>
                            <button
                                type="button"
                                onClick={() => login("/cart")}
                                className="mt-5 w-full rounded-2xl bg-[#4E6B56] py-3 text-xs font-bold text-white shadow-md shadow-[#4E6B56]/25 transition hover:bg-[#3E5645]"
                            >
                                Sign In & Continue
                            </button>
                        </div>
                    ) : (
                        <form
                            onSubmit={handlePlaceOrder}
                            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                        >
                            <h2 className="text-base font-bold text-slate-900">Customer & Delivery</h2>

                            {customer ? (
                                <div className="flex items-center gap-3 rounded-xl border border-[#D0E2D6] bg-[#EBF3EE]/60 p-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#4E6B56] text-sm font-bold text-white">
                                        {avatarUrl && !avatarFailed ? (
                                            <img
                                                src={avatarUrl}
                                                alt={customer.givenName}
                                                onError={() => setAvatarFailed(true)}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            (customer.givenName || "U")[0].toUpperCase()
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-bold text-slate-900">
                                            {customer.givenName} {customer.familyName}
                                        </p>
                                        <p className="truncate text-[11px] text-slate-500">
                                            {customer.email || customer.username}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-xs text-slate-500">Loading customer profile...</p>
                            )}

                            <div className="space-y-3 pt-1">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Street Address
                                    </label>
                                    <input
                                        value={street}
                                        onChange={(e) => setStreet(e.target.value)}
                                        placeholder="Street 271"
                                        required
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 transition focus:border-[#4E6B56] focus:outline-none focus:ring-2 focus:ring-[#4E6B56]/20"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            Postal Code
                                        </label>
                                        <input
                                            value={postalCode}
                                            onChange={(e) => setPostalCode(e.target.value)}
                                            placeholder="12000"
                                            required
                                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 transition focus:border-[#4E6B56] focus:outline-none focus:ring-2 focus:ring-[#4E6B56]/20"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700">
                                            City
                                        </label>
                                        <input
                                            value={city}
                                            onChange={(e) => setCity(e.target.value)}
                                            placeholder="Phnom Penh"
                                            required
                                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 transition focus:border-[#4E6B56] focus:outline-none focus:ring-2 focus:ring-[#4E6B56]/20"
                                        />
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={placing || items.length === 0 || !customer}
                                className="w-full rounded-2xl bg-[#4E6B56] py-3 text-xs font-bold text-white shadow-md shadow-[#4E6B56]/25 transition hover:bg-[#3E5645] disabled:opacity-50"
                            >
                                {placing ? "Creating Order..." : "Place Order & Proceed to Payment"}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}