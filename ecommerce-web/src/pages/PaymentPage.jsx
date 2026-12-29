import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BakongQRPayment } from "../components/bakong/BakongQRPayment";
import { StripeElementsMode } from "../components/stripe/StripeModeComponents";
import { apiFetch } from "../lib/api";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export function PaymentPage({ accessToken = null }) {
    const { orderId } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [method, setMethod] = useState("BAKONG");
    const [attempt, setAttempt] = useState(0);
    const [paymentState, setPaymentState] = useState({
        loading: true,
        payment: null,
        error: null,
    });

    // 1. Load authoritative order summary from Order Service
    useEffect(() => {
        if (!orderId) return;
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
    }, [orderId, accessToken]);

    // 2. Initialize payment when order is ready, method changes, or user clicks Regenerate
    useEffect(() => {
        if (!orderId || !order || order.status === "PAID") return;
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
    }, [orderId, order, method, attempt, accessToken]);

    function handleSelectMethod(nextMethod) {
        if (nextMethod === method) return;
        setMethod(nextMethod);
        setPaymentState({ loading: true, payment: null, error: null });
    }

    function handleRegenerate() {
        setPaymentState({ loading: true, payment: null, error: null });
        setAttempt((n) => n + 1);
    }

    const { loading, payment, error } = paymentState;

    return (
        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-8 p-6 md:grid-cols-2">
            {/* Left: Order Summary */}
            <div className="space-y-4 rounded-xl border bg-white p-6">
                <h2 className="text-xl font-bold">Order Summary</h2>
                {order ? (
                    <>
                        <div className="space-y-1 text-sm text-gray-600">
                            <p>Order #: <strong>{order.orderNumber}</strong></p>
                            <p>Status: <strong>{order.status}</strong></p>
                        </div>
                        <ul className="divide-y border-y py-2 text-sm">
                            {(order.items || []).map((item, idx) => (
                                <li key={idx} className="flex justify-between py-2">
                                    <span>{item.productName} x {item.quantity}</span>
                                    <span>{order.currency} {item.subTotal}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="flex justify-between text-lg font-bold">
                            <span>Total</span>
                            <span>{order.currency} {order.totalAmount}</span>
                        </div>
                    </>
                ) : (
                    <p className="text-sm text-gray-500">Loading order...</p>
                )}
            </div>

            {/* Right: Choose Bakong KHQR or Stripe Elements */}
            <div className="space-y-4">
                <h2 className="text-xl font-bold">Choose Payment Method</h2>
                <div className="grid grid-cols-2 gap-3">
                    <button
                        onClick={() => handleSelectMethod("BAKONG")}
                        className={`rounded-lg border py-3 font-semibold ${
                            method === "BAKONG" ? "border-red-600 bg-red-50 text-red-700" : "bg-white"
                        }`}
                    >
                        Bakong KHQR
                    </button>
                    <button
                        onClick={() => handleSelectMethod("STRIPE")}
                        className={`rounded-lg border py-3 font-semibold ${
                            method === "STRIPE" ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "bg-white"
                        }`}
                    >
                        Stripe / Card
                    </button>
                </div>

                {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}
                {loading && <p className="text-sm text-gray-500">Initializing payment...</p>}

                {payment && method === "BAKONG" && (
                    <BakongQRPayment
                        key={payment.id}
                        payment={payment}
                        accessToken={accessToken}
                        paymentApiUrl={API_BASE}
                        onPaid={(id) => navigate(`/orders/${orderId}/result?payment_id=${id}`)}
                        onRegenerate={handleRegenerate}
                    />
                )}

                {payment?.stripe_client_secret && method === "STRIPE" && (
                    <div className="rounded-xl border bg-white p-6">
                        <StripeElementsMode
                            key={payment.stripe_client_secret}
                            clientSecret={payment.stripe_client_secret}
                            amountLabel={`${payment.currency} ${payment.amount}`}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}