import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BakongQRPayment } from "../components/bakong/BakongQRPayment";
import { StripeElementsMode } from "../components/stripe/StripeModeComponents";
import { apiFetch } from "../lib/api";
import { useAuth } from "../store/useAuth";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export function PaymentPage({ accessToken = null }) {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated, loading: authLoading, login } = useAuth();

    const [order, setOrder] = useState(null);
    const [method, setMethod] = useState(null);
    const [attempt, setAttempt] = useState(0);
    const [paymentState, setPaymentState] = useState({
        loading: false,
        payment: null,
        error: null,
    });

    useEffect(() => {
        if (authLoading || !isAuthenticated || !orderId) return;
        let cancelled = false;

        apiFetch(`${API_BASE}/api/orders/${orderId}`, accessToken)
            .then((res) => {
                if (!cancelled) setOrder(res.data ?? res);
            })
            .catch((err) => {
                if (!cancelled) {
                    setPaymentState({ loading: false, payment: null, error: err.message });
                }
            });

        return () => {
            cancelled = true;
        };
    }, [authLoading, isAuthenticated, orderId, accessToken]);

    useEffect(() => {
        if (authLoading || !isAuthenticated || !orderId || !order || !method || order.status === "PAID") {
            return;
        }
        let cancelled = false;

        apiFetch(`${API_BASE}/api/payments`, accessToken, {
            method: "POST",
            body: JSON.stringify({
                order_id: orderId,
                method,
                stripe_ui_mode: "elements",
            }),
        })
            .then((created) => {
                if (!cancelled) {
                    setPaymentState({ loading: false, payment: created, error: null });
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setPaymentState({ loading: false, payment: null, error: err.message });
                }
            });

        return () => {
            cancelled = true;
        };
    }, [authLoading, isAuthenticated, orderId, order, method, attempt, accessToken]);

    function handleSelectMethod(nextMethod) {
        if (nextMethod === method) return;
        setMethod(nextMethod);
        setPaymentState({ loading: true, payment: null, error: null });
    }

    function handleRegenerate() {
        setPaymentState({ loading: true, payment: null, error: null });
        setAttempt((n) => n + 1);
    }

    if (!authLoading && !isAuthenticated) {
        return (
            <div className="mx-auto max-w-md px-4 py-12 text-center">
                <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                    <h2 className="text-base font-bold text-slate-900">Sign In Required</h2>
                    <p className="mt-1.5 text-xs text-slate-500">
                        Please sign in to complete payment for this order.
                    </p>
                    <button
                        type="button"
                        onClick={() => login(`/checkout/${orderId}`)}
                        className="mt-5 w-full rounded-2xl bg-[#4E6B56] py-3 text-xs font-bold text-white shadow-md shadow-[#4E6B56]/25 hover:bg-[#3E5645]"
                    >
                        Sign In to Pay
                    </button>
                </div>
            </div>
        );
    }

    const { loading, payment, error } = paymentState;

    return (
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-7 flex items-center justify-center gap-3 text-xs font-bold">
                <span className="rounded-full bg-[#EBF3EE] px-3.5 py-1 text-[#4E6B56]">✓ 1. Bag & Delivery</span>
                <span className="h-px w-8 bg-[#4E6B56]" />
                <span className="rounded-full bg-[#4E6B56] px-3.5 py-1 text-white">2. Payment</span>
                <span className="h-px w-8 bg-slate-300" />
                <span className="rounded-full bg-white px-3.5 py-1 text-slate-400 ring-1 ring-slate-200">3. Confirmed</span>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                <div className="md:col-span-5">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-base font-bold text-slate-900">Order Summary</h2>
                        {order ? (
                            <div className="mt-4 space-y-4">
                                <div className="flex items-center justify-between rounded-xl bg-[#f7f8fa] px-3.5 py-2.5 text-xs">
                                    <div>
                                        <p className="text-[11px] text-slate-400">Order Number</p>
                                        <p className="font-mono text-xs font-bold text-slate-800">{order.orderNumber}</p>
                                    </div>
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                            order.status === "PAID"
                                                ? "border border-[#D0E2D6] bg-[#EBF3EE] text-[#4E6B56]"
                                                : "bg-amber-50 text-amber-700"
                                        }`}
                                    >
                                        {order.status}
                                    </span>
                                </div>

                                <ul className="divide-y divide-slate-100 border-y border-slate-100 py-1 text-xs">
                                    {(order.items || []).map((item, idx) => (
                                        <li key={idx} className="flex justify-between py-2 text-slate-700">
                                            <span>
                                                <strong className="text-slate-900">{item.productName}</strong> × {item.quantity}
                                            </span>
                                            <span className="font-semibold">
                                                {order.currency} {Number(item.subTotal).toFixed(2)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>

                                <div className="flex items-baseline justify-between pt-1">
                                    <span className="text-xs font-bold text-slate-600">Amount Due</span>
                                    <span className="text-xl font-bold text-[#4E6B56]">
                                        {order.currency} {Number(order.totalAmount).toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <p className="mt-4 text-xs text-slate-400">Loading order details...</p>
                        )}
                    </div>
                </div>

                <div className="space-y-4 md:col-span-7">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-base font-bold text-slate-900">Choose Payment Method</h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Select your preferred payment method to continue.
                        </p>

                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <button
                                type="button"
                                disabled={!order || order.status === "PAID"}
                                onClick={() => handleSelectMethod("BAKONG")}
                                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition disabled:opacity-50 ${
                                    method === "BAKONG"
                                        ? "border-red-600 bg-red-50/70 ring-2 ring-red-600/15"
                                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                                }`}
                            >
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-600 text-[11px] font-bold text-white">
                                    KHQR
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900">Bakong KHQR</p>
                                    <p className="text-[11px] text-slate-500">ABA, ACLEDA, Wing, Bakong</p>
                                </div>
                            </button>

                            <button
                                type="button"
                                disabled={!order || order.status === "PAID"}
                                onClick={() => handleSelectMethod("STRIPE")}
                                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition disabled:opacity-50 ${
                                    method === "STRIPE"
                                        ? "border-[#4E6B56] bg-[#EBF3EE]/70 ring-2 ring-[#4E6B56]/15"
                                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                                }`}
                            >
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#181B20] text-white">
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900">Stripe / Card</p>
                                    <p className="text-[11px] text-slate-500">Visa, Mastercard, Link</p>
                                </div>
                            </button>
                        </div>

                        {!method && order && order.status !== "PAID" && (
                            <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-[#f7f8fa] p-5 text-center text-xs text-slate-500">
                                Choose <strong>Bakong KHQR</strong> or <strong>Stripe / Card</strong> above to continue.
                            </div>
                        )}

                        {order?.status === "PAID" && (
                            <div className="mt-4 rounded-xl border border-[#D0E2D6] bg-[#EBF3EE] p-3.5 text-xs font-semibold text-[#4E6B56]">
                                This order has already been paid.
                            </div>
                        )}

                        {error && (
                            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
                                {error}
                            </div>
                        )}

                        {loading && (
                            <div className="mt-4 flex items-center justify-center gap-2 py-8 text-xs font-medium text-slate-500">
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#4E6B56] border-t-transparent" />
                                Initializing secure payment session...
                            </div>
                        )}

                        {payment && method === "BAKONG" && (
                            <div className="mt-4">
                                <BakongQRPayment
                                    key={payment.id}
                                    payment={payment}
                                    accessToken={accessToken}
                                    paymentApiUrl={API_BASE}
                                    onPaid={(id) => navigate(`/orders/${orderId}/result?payment_id=${id}`)}
                                    onRegenerate={handleRegenerate}
                                />
                            </div>
                        )}

                        {payment?.stripe_client_secret && method === "STRIPE" && (
                            <div className="mt-4 rounded-xl border border-slate-200 bg-[#f7f8fa] p-5">
                                <StripeElementsMode
                                    key={payment.stripe_client_secret}
                                    clientSecret={payment.stripe_client_secret}
                                    amountLabel={`${payment.currency} ${Number(payment.amount).toFixed(2)}`}
                                    defaultEmail={user?.email || ""}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}