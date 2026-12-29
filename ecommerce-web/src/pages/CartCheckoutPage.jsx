import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../lib/api";
import { useCart } from "../store/useCart";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export function CartCheckoutPage({ accessToken = null }) {
    const { items, updateQuantity, clearCart, total } = useCart();
    const navigate = useNavigate();

    const [customer, setCustomer] = useState(null);
    const [street, setStreet] = useState("Street 271");
    const [postalCode, setPostalCode] = useState("12000");
    const [city, setCity] = useState("Phnom Penh");
    const [placing, setPlacing] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;
        async function loadProfile() {
            try {
                const me = await apiFetch(`${API_BASE}/api/me`, accessToken);
                const queryParam = me.email
                    ? `email=${encodeURIComponent(me.email)}`
                    : `username=${encodeURIComponent(me.user_id)}`;

                let list = await apiFetch(`${API_BASE}/api/customers/query?${queryParam}`, accessToken);
                if (!Array.isArray(list) || list.length === 0) {
                    list = await apiFetch(`${API_BASE}/api/customers`, accessToken);
                }
                if (!cancelled && Array.isArray(list) && list.length > 0) {
                    setCustomer(list[0]);
                }
            } catch (err) {
                if (!cancelled) setError(`Could not load customer profile: ${err.message}`);
            }
        }
        loadProfile();
        return () => {
            cancelled = true;
        };
    }, [accessToken]);

    async function handlePlaceOrder(e) {
        e.preventDefault();
        if (items.length === 0) return;
        if (!customer) {
            setError("Please log in and make sure a customer profile exists.");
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
        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-8 p-6 md:grid-cols-2">
            {/* Left: Cart Items */}
            <div className="space-y-4 rounded-xl border bg-white p-6">
                <h2 className="text-xl font-bold">Shopping Cart</h2>
                {items.length === 0 ? (
                    <p className="text-sm text-gray-500">Your cart is empty.</p>
                ) : (
                    <>
                        <ul className="divide-y">
                            {items.map((item) => (
                                <li key={item.productId} className="flex items-center justify-between py-3">
                                    <div>
                                        <p className="font-medium">{item.productName}</p>
                                        <p className="text-sm text-gray-500">${item.price.toFixed(2)} each</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                            className="rounded border px-2 py-0.5"
                                        >
                                            -
                                        </button>
                                        <span>{item.quantity}</span>
                                        <button
                                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                            className="rounded border px-2 py-0.5"
                                        >
                                            +
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <div className="flex justify-between border-t pt-3 text-lg font-bold">
                            <span>Total</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                    </>
                )}
            </div>

            {/* Right: Customer Profile & Delivery Address */}
            <form onSubmit={handlePlaceOrder} className="space-y-4 rounded-xl border bg-white p-6">
                <h2 className="text-xl font-bold">Customer & Delivery</h2>
                {customer ? (
                    <div className="rounded-lg bg-gray-50 p-3 text-sm">
                        <p className="font-semibold">
                            {customer.givenName} {customer.familyName}
                        </p>
                        <p className="text-gray-600">{customer.email || customer.username}</p>
                    </div>
                ) : (
                    <p className="text-sm text-amber-600">Loading customer profile (make sure you are logged in)...</p>
                )}

                <div className="space-y-3">
                    <input
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        placeholder="Street"
                        required
                        className="w-full rounded-lg border px-3 py-2 text-sm"
                    />
                    <input
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="Postal Code"
                        required
                        className="w-full rounded-lg border px-3 py-2 text-sm"
                    />
                    <input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        required
                        className="w-full rounded-lg border px-3 py-2 text-sm"
                    />
                </div>

                {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

                <button
                    type="submit"
                    disabled={placing || items.length === 0 || !customer}
                    className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                    {placing ? "Placing Order..." : "Place Order & Proceed to Payment"}
                </button>
            </form>
        </div>
    );
}