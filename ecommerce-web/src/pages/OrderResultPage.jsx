import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { apiFetch } from "../lib/api";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export function OrderResultPage({ accessToken = null }) {
    const { orderId } = useParams();
    const [params] = useSearchParams();
    const paymentId = params.get("payment_id");

    const [payment, setPayment] = useState(null);
    const [order, setOrder] = useState(null);

    useEffect(() => {
        if (!paymentId) return;
        let active = true;

        async function poll() {
            const p = await apiFetch(`${API_BASE}/api/payments/${paymentId}`, accessToken);
            if (!active) return;
            setPayment(p);

            if (p.status === "PAID" && orderId) {
                const o = await apiFetch(`${API_BASE}/api/orders/${orderId}`, accessToken);
                if (active) setOrder(o.data ?? o);
            }
        }

        poll();
        const timer = setInterval(() => {
            if (payment?.status === "PENDING") poll();
        }, 3000);

        return () => {
            active = false;
            clearInterval(timer);
        };
    }, [paymentId, orderId, accessToken, payment?.status]);

    return (
        <div className="mx-auto max-w-xl space-y-4 p-6 text-center">
            <h1 className="text-2xl font-bold">Order Payment Result</h1>

            {(!payment || payment.status === "PENDING") && (
                <div className="rounded-xl border bg-amber-50 p-6 text-amber-800">
                    Waiting for payment confirmation from Stripe webhook / Bakong...
                </div>
            )}

            {payment?.status === "PAID" && (
                <div className="space-y-2 rounded-xl border border-green-200 bg-green-50 p-6 text-green-800">
                    <p className="text-xl font-bold">Payment Confirmed!</p>
                    <p>Method: {payment.method} | Amount: {payment.currency} {payment.amount}</p>
                    <p className="break-all text-xs">Transaction Ref: {payment.transaction_ref}</p>
                    {order && <p className="font-semibold">Order Status: {order.status}</p>}
                </div>
            )}

            {(payment?.status === "FAILED" || payment?.status === "EXPIRED") && (
                <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
                    <p className="font-bold">Payment {payment.status}</p>
                    {payment.failure_reason && <p className="text-sm">{payment.failure_reason}</p>}
                    <Link
                        to={`/checkout/${orderId}`}
                        className="inline-block rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white"
                    >
                        Try Again
                    </Link>
                </div>
            )}
        </div>
    );
}