import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { apiFetch } from "../lib/api";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";
const PAYMENT_API = import.meta.env.VITE_PAYMENT_API_URL || "http://localhost:8000";
const WS_BASE = import.meta.env.VITE_PAYMENT_WS_URL || "ws://localhost:8000";
const ZERO_DECIMAL_CURRENCIES = new Set(["JPY", "KRW", "VND"]);

export function OrderResultPage({ accessToken = null }) {
    const { orderId } = useParams();
    const [params] = useSearchParams();
    const paymentId = params.get("payment_id");
    const sessionId = params.get("session_id");
    const isDemo = Boolean(orderId && orderId.startsWith("DEMO-"));

    const [payment, setPayment] = useState(null);
    const [order, setOrder] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        let active = true;

        // Demo flow from /stripe-modes (verified directly from Stripe)
        if (isDemo && sessionId) {
            async function fetchDemoSession() {
                try {
                    const s = await apiFetch(
                        `${PAYMENT_API}/api/stripe/demo-session/${sessionId}`
                    );
                    if (!active) return;

                    const currency = (s.currency || "USD").toUpperCase();
                    const divisor = ZERO_DECIMAL_CURRENCIES.has(currency) ? 1 : 100;
                    const amount = (s.amount_total ?? 0) / divisor;
                    const modeLabel = orderId.replace("DEMO-", "").toLowerCase();

                    let status = "PENDING";
                    if (s.payment_status === "paid" || s.payment_status === "no_payment_required") {
                        status = "PAID";
                    } else if (s.status === "expired") {
                        status = "EXPIRED";
                    }

                    setPayment({
                        status,
                        method: `STRIPE (${modeLabel})`,
                        currency,
                        amount,
                    });
                    setError(null);
                } catch (err) {
                    if (active) setError(err.message);
                }
            }

            fetchDemoSession();
            return () => {
                active = false;
            };
        }

        // Real e-commerce order flow (PostgreSQL + WebSocket)
        if (!paymentId) return;
        let finished = false;

        async function loadOrder() {
            if (!orderId) return;
            try {
                const o = await apiFetch(`${API_BASE}/api/orders/${orderId}`, accessToken);
                if (active) setOrder(o.data ?? o);
            } catch {
                // Ignore if order lookup fails
            }
        }

        async function fetchStatus() {
            if (finished) return;
            try {
                const p = await apiFetch(`${API_BASE}/api/payments/${paymentId}`, accessToken);
                if (!active) return;
                setPayment(p);
                setError(null);

                if (p.status !== "PENDING") {
                    finished = true;
                    if (p.status === "PAID") loadOrder();
                }
            } catch (err) {
                if (active) setError(err.message);
            }
        }

        fetchStatus();

        const ws = new WebSocket(`${WS_BASE}/api/payments/ws/${paymentId}`);
        ws.onopen = () => {
            if (!active) ws.close();
        };
        ws.onmessage = (event) => {
            if (!active) return;
            const msg = JSON.parse(event.data);
            setPayment((prev) => ({ ...(prev || {}), ...msg }));
            setError(null);

            if (msg.status !== "PENDING") {
                finished = true;
                if (msg.status === "PAID") loadOrder();
            }
        };

        const timer = setInterval(fetchStatus, 5000);

        return () => {
            active = false;
            clearInterval(timer);
            if (ws.readyState === WebSocket.OPEN) {
                ws.close();
            }
        };
    }, [paymentId, sessionId, orderId, isDemo, accessToken]);

    return (
        <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
            <div className="mb-7 flex items-center justify-center gap-3 text-xs font-bold">
                <span className="rounded-full bg-[#EBF3EE] px-3.5 py-1 text-[#4E6B56]">✓ Bag</span>
                <span className="h-px w-6 bg-[#4E6B56]" />
                <span className="rounded-full bg-[#EBF3EE] px-3.5 py-1 text-[#4E6B56]">✓ Payment</span>
                <span className="h-px w-6 bg-[#4E6B56]" />
                <span className="rounded-full bg-[#4E6B56] px-3.5 py-1 text-white">Confirmed</span>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
                {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
                        {error}
                    </div>
                )}

                {(!payment || payment.status === "PENDING") && !error && (
                    <div className="space-y-3 py-4">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50">
                            <span className="h-6 w-6 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
                        </div>
                        <h1 className="text-lg font-bold text-slate-900">Confirming Payment</h1>
                        <p className="text-xs text-slate-500">
                            Waiting for real-time confirmation from Stripe webhook / Bakong...
                        </p>
                    </div>
                )}

                {payment?.status === "PAID" && (
                    <div className="space-y-4">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#4E6B56] text-2xl font-bold text-white shadow-md shadow-[#4E6B56]/30">
                            ✓
                        </div>
                        <h1 className="text-xl font-bold text-slate-900">
                            Payment Paid Successfully!
                        </h1>
                        <p className="text-xs text-slate-500">
                            {isDemo
                                ? "Your Stripe UI Mode demo payment succeeded."
                                : "Thank you for shopping with ISTAD Store. Your order is confirmed."}
                        </p>

                        <div className="space-y-2 rounded-xl bg-[#f7f8fa] p-4 text-xs">
                            <div className="flex justify-between">
                                <span className="text-slate-500">Payment Method</span>
                                <span className="font-bold text-slate-900">{payment.method}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Total Paid</span>
                                <span className="font-bold text-[#4E6B56]">
                                    {payment.currency} {Number(payment.amount).toFixed(2)}
                                </span>
                            </div>
                            {order && (
                                <div className="flex items-center justify-between border-t border-slate-200/70 pt-2">
                                    <span className="text-slate-500">Order Status</span>
                                    <span className="rounded-full border border-[#D0E2D6] bg-[#EBF3EE] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#4E6B56]">
                                        {order.status}
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2 pt-1">
                            {isDemo && (
                                <Link
                                    to="/stripe-modes"
                                    className="inline-block w-full rounded-2xl bg-[#4E6B56] py-3 text-xs font-bold text-white shadow-md shadow-[#4E6B56]/25 transition hover:bg-[#3E5645]"
                                >
                                    Back to Stripe UI Modes
                                </Link>
                            )}
                            <Link
                                to="/"
                                className={`inline-block w-full rounded-2xl py-3 text-xs font-bold transition ${
                                    isDemo
                                        ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                                        : "bg-[#4E6B56] text-white shadow-md shadow-[#4E6B56]/25 hover:bg-[#3E5645]"
                                }`}
                            >
                                Continue Shopping
                            </Link>
                        </div>
                    </div>
                )}

                {(payment?.status === "FAILED" || payment?.status === "EXPIRED") && (
                    <div className="space-y-3.5">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-xl font-bold text-red-600">
                            !
                        </div>
                        <h1 className="text-lg font-bold text-slate-900">
                            Payment {payment.status}
                        </h1>
                        {payment.failure_reason && (
                            <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">
                                {payment.failure_reason}
                            </p>
                        )}
                        <Link
                            to={isDemo ? "/stripe-modes" : `/checkout/${orderId}`}
                            className="inline-block w-full rounded-2xl bg-[#181B20] py-3 text-xs font-bold text-white transition hover:bg-[#4E6B56]"
                        >
                            Try Payment Again
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}