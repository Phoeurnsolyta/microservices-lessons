import { useEffect, useState } from "react";

export function BakongQRPayment({
                                    payment,
                                    accessToken = null,
                                    paymentApiUrl = "",
                                    onPaid,
                                    onRegenerate,
                                }) {
    const [qrBlobUrl, setQrBlobUrl] = useState(null);
    const [status, setStatus] = useState(payment.status);
    const [secondsLeft, setSecondsLeft] = useState(() =>
        Math.max(0, Math.floor((new Date(payment.expires_at).getTime() - Date.now()) / 1000))
    );

    useEffect(() => {
        let url = null;
        const headers = {};
        if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

        fetch(`${paymentApiUrl}/api/payments/${payment.id}/qr`, {
            headers,
            credentials: "include",
        })
            .then((res) => res.blob())
            .then((blob) => {
                url = URL.createObjectURL(blob);
                setQrBlobUrl(url);
            });

        return () => {
            if (url) URL.revokeObjectURL(url);
        };
    }, [payment.id, accessToken, paymentApiUrl]);


    useEffect(() => {
        if (status !== "PENDING") return;
        const timer = setInterval(() => {
            const rem = Math.max(
                0,
                Math.floor((new Date(payment.expires_at).getTime() - Date.now()) / 1000)
            );
            setSecondsLeft(rem);
            if (rem === 0) setStatus("EXPIRED");
        }, 1000);
        return () => clearInterval(timer);
    }, [payment.expires_at, status]);


    useEffect(() => {
        if (status !== "PENDING") return;
        const headers = {};
        if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

        const poller = setInterval(async () => {
            const res = await fetch(`${paymentApiUrl}/api/payments/${payment.id}`, {
                headers,
                credentials: "include",
            });
            if (!res.ok) return;
            const latest = await res.json();
            setStatus(latest.status);
            if (latest.status === "PAID") {
                onPaid(payment.id);
            }
        }, 8000);

        return () => clearInterval(poller);
    }, [payment.id, status, accessToken, paymentApiUrl, onPaid]);

    const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
    const ss = String(secondsLeft % 60).padStart(2, "0");

    return (
        <div className="flex flex-col items-center space-y-4 rounded-xl border bg-white p-6">
            <div className="text-center">
                <p className="text-xs font-semibold uppercase tracking-wide text-red-600">Bakong KHQR</p>
                <p className="text-2xl font-bold">
                    {payment.currency} {payment.amount}
                </p>
            </div>

            {status === "PENDING" && qrBlobUrl && (
                <>
                    <img src={qrBlobUrl} alt="Bakong KHQR" className="h-64 w-64 rounded-lg border p-2" />
                    <p className="text-sm font-medium text-amber-600">Expires in {mm}:{ss}</p>
                    <p className="text-xs text-gray-500">Scan with ABA / ACLEDA / Bakong / Wing</p>
                </>
            )}

            {status === "PAID" && (
                <div className="w-full rounded-lg bg-green-50 p-4 text-center font-medium text-green-700">
                    Payment confirmed! Updating your order...
                </div>
            )}

            {(status === "EXPIRED" || status === "FAILED") && (
                <div className="space-y-3 text-center">
                    <p className="text-sm font-medium text-red-600">
                        {status === "EXPIRED" ? "QR code expired." : "Payment failed. Please try again."}
                    </p>
                    <button
                        onClick={onRegenerate}
                        className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                    >
                        Generate New KHQR
                    </button>
                </div>
            )}
        </div>
    );
}