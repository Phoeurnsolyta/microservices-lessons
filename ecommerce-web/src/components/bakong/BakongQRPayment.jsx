import { useEffect, useState } from "react";

const WS_BASE = import.meta.env.VITE_PAYMENT_WS_URL || "ws://localhost:8000";

function extractMerchantNameFromKhqr(khqrString) {
    if (!khqrString || typeof khqrString !== "string") return "ISTAD Store";
    let i = 0;
    while (i + 4 <= khqrString.length) {
        const tag = khqrString.slice(i, i + 2);
        const len = parseInt(khqrString.slice(i + 2, i + 4), 10);
        if (Number.isNaN(len) || len < 0 || i + 4 + len > khqrString.length) break;
        const val = khqrString.slice(i + 4, i + 4 + len);
        if (tag === "59" && val.trim()) return val.trim();
        i += 4 + len;
    }
    return "ISTAD Store";
}

function formatKhqrAmount(amount, currency) {
    const num = Number(amount);
    if (Number.isNaN(num)) return String(amount ?? "0");
    if ((currency || "").toUpperCase() === "KHR") {
        return num.toLocaleString("en-US", { maximumFractionDigits: 0 });
    }
    return num.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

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
        let active = true;

        const ws = new WebSocket(`${WS_BASE}/api/payments/ws/${payment.id}`);
        ws.onopen = () => {
            if (!active) ws.close();
        };
        ws.onmessage = (event) => {
            if (!active) return;
            const msg = JSON.parse(event.data);
            setStatus(msg.status);
            if (msg.status === "PAID") {
                onPaid(payment.id);
            }
        };

        const headers = {};
        if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

        const poller = setInterval(async () => {
            const res = await fetch(`${paymentApiUrl}/api/payments/${payment.id}`, {
                headers,
                credentials: "include",
            });
            if (!res.ok || !active) return;
            const latest = await res.json();
            setStatus(latest.status);
            if (latest.status === "PAID") {
                onPaid(payment.id);
            }
        }, 8000);

        return () => {
            active = false;
            clearInterval(poller);
            if (ws.readyState === WebSocket.OPEN) {
                ws.close();
            }
        };
    }, [payment.id, status, accessToken, paymentApiUrl, onPaid]);

    const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
    const ss = String(secondsLeft % 60).padStart(2, "0");
    const currency = (payment.currency || "USD").toUpperCase();
    const currencySymbol = currency === "KHR" ? "៛" : "$";
    const merchantName = extractMerchantNameFromKhqr(payment.khqr_string);
    const formattedAmount = formatKhqrAmount(payment.amount, currency);
    const isUrgent = secondsLeft > 0 && secondsLeft <= 60;

    if (status === "PAID") {
        return (
            <div className="rounded-2xl border border-[#D0E2D6] bg-[#EBF3EE] p-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#4E6B56] text-xl font-bold text-white shadow-sm">
                    ✓
                </div>
                <p className="mt-3 text-sm font-bold text-[#2F4535]">
                    KHQR Payment Confirmed!
                </p>
                <p className="mt-1 text-xs text-[#4E6B56]">
                    Redirecting to your paid order...
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center py-3">
            {/* Official NBC KHQR Card — 20:29 ratio, #E1232E Bravery Red, Nunito Sans */}
            <div
                className="relative w-full max-w-[320px] overflow-hidden rounded-[20px] bg-white shadow-[0_0_16px_rgba(0,0,0,0.10)]"
                style={{
                    aspectRatio: "20 / 29",
                    fontFamily: "'Nunito Sans', sans-serif",
                }}
            >
                <div className="flex h-full flex-col">
                    {/* Official Red Header (~12% height) */}
                    <div className="relative flex h-[12%] min-h-[56px] shrink-0 items-center justify-center bg-[#E1232E]">
                        {/* Official Geometric KHQR Wordmark */}
                        <svg
                            viewBox="0 0 102 26"
                            className="h-[22px] w-auto"
                            fill="none"
                            aria-label="KHQR"
                            role="img"
                        >
                            {/* K */}
                            <path
                                d="M7 4V22M21 4L9.5 13L21 22"
                                stroke="#FFFFFF"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            {/* H */}
                            <path
                                d="M29 4V22M44 4V22M29 13H44"
                                stroke="#FFFFFF"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            {/* Q */}
                            <rect
                                x="53"
                                y="4.5"
                                width="16"
                                height="15"
                                rx="2.5"
                                stroke="#FFFFFF"
                                strokeWidth="3.2"
                            />
                            <path
                                d="M62 14L70 22"
                                stroke="#FFFFFF"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                            />
                            {/* R */}
                            <path
                                d="M79 22V10.5C79 6.5 82 4.5 87 4.5C91 4.5 94 6.5 95 9.5M84 14L95 22"
                                stroke="#FFFFFF"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>

                        {/* Official 45° Right-Corner Red Triangle Notch */}
                        <div
                            aria-hidden="true"
                            className="absolute right-0 -bottom-[26px] h-[26px] w-[26px] bg-[#E1232E]"
                            style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%)" }}
                        />
                    </div>

                    {/* Left-Aligned Merchant Name & Amount (Official NBC UX Rule) */}
                    <div className="px-[10%] pt-6 pb-4 text-left">
                        <p className="truncate pr-5 text-[14px] font-medium leading-snug text-black">
                            {merchantName}
                        </p>
                        <div className="mt-0.5 flex items-baseline gap-2">
                            <span className="text-[30px] font-extrabold leading-tight tracking-normal text-black">
                                {formattedAmount}
                            </span>
                            <span className="text-[14px] font-normal text-black">
                                {currency}
                            </span>
                        </div>
                    </div>

                    {/* Official Wide-Spaced Dashed Separator */}
                    <div
                        aria-hidden="true"
                        className="h-[2px] w-full shrink-0"
                        style={{
                            backgroundImage:
                                "repeating-linear-gradient(to right, #A3A3A3 0px, #A3A3A3 8px, transparent 8px, transparent 15px)",
                        }}
                    />

                    {/* QR Code Scan Area */}
                    <div className="relative flex flex-1 items-center justify-center px-[8%] py-[6%]">
                        {qrBlobUrl ? (
                            <div
                                className={`relative flex aspect-square w-full max-w-[260px] items-center justify-center transition ${
                                    status !== "PENDING" ? "opacity-20 blur-[2px]" : ""
                                }`}
                            >
                                <img
                                    src={qrBlobUrl}
                                    alt="Official Bakong KHQR"
                                    className="h-full w-full object-contain"
                                />

                                {/* Official Center Currency Emblem ($ or ៛) */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white bg-black text-white shadow-sm"
                                >
                                    <span className="text-[18px] font-extrabold leading-none">
                                        {currencySymbol}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-2 text-xs text-slate-400">
                                <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#E1232E] border-t-transparent" />
                                Generating KHQR...
                            </div>
                        )}

                        {/* Expired / Failed Overlay */}
                        {(status === "EXPIRED" || status === "FAILED") && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/85 px-6 text-center backdrop-blur-[1px]">
                                <p className="text-sm font-bold text-[#E1232E]">
                                    {status === "EXPIRED"
                                        ? "KHQR Code Expired"
                                        : "Payment Failed"}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Generate a fresh QR code to try again.
                                </p>
                                <button
                                    type="button"
                                    onClick={onRegenerate}
                                    className="mt-4 rounded-xl bg-[#E1232E] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#c51d27]"
                                >
                                    Generate New KHQR
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* External Status & Supported Apps (outside official KHQR card frame) */}
            {status === "PENDING" && (
                <div className="mt-4 flex flex-col items-center gap-2 text-center">
                    <div
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold ${
                            isUrgent
                                ? "bg-red-50 text-[#E1232E]"
                                : "bg-amber-50 text-amber-700"
                        }`}
                    >
                        <span
                            className={`h-2 w-2 animate-pulse rounded-full ${
                                isUrgent ? "bg-[#E1232E]" : "bg-amber-500"
                            }`}
                        />
                        Expires in {mm}:{ss}
                    </div>
                    <p className="text-xs text-slate-500">
                        Scan with Bakong, ABA, ACLEDA, Wing, or any KHQR-supported app
                    </p>
                </div>
            )}
        </div>
    );
}