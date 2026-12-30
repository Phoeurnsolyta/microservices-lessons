import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
    StripeCheckoutFormMode,
    StripeElementsMode,
    StripeEmbeddedPage,
} from "../components/stripe/StripeModeComponents";
import { apiFetch } from "../lib/api";

const PAYMENT_API = import.meta.env.VITE_PAYMENT_API_URL || "http://localhost:8000";

const MODE_INFO = {
    hosted_page: {
        label: "hosted_page",
        badge: "Redirect (session.url)",
        desc: "Redirects the customer to Stripe's official hosted Checkout page.",
    },
    embedded_page: {
        label: "embedded_page",
        badge: "<EmbeddedCheckout />",
        desc: "Full Stripe Checkout experience embedded directly inside your website.",
    },
    form: {
        label: "form",
        badge: "<CheckoutForm />",
        desc: "Pre-built Stripe payment form rendered inside your own page layout.",
    },
    elements: {
        label: "elements",
        badge: "<PaymentElement />",
        desc: "Fully customizable Stripe Elements styled to match the ISTAD Sage theme.",
    },
};

export function StripeModesDemoPage() {
    const [searchParams] = useSearchParams();
    const cancelled = searchParams.get("cancelled") === "true";

    const [mode, setMode] = useState("hosted_page");
    const [sessionState, setSessionState] = useState({
        loading: true,
        clientSecret: null,
        checkoutUrl: null,
        error: null,
    });

    function handleSelectMode(nextMode) {
        if (nextMode === mode) return;
        setMode(nextMode);
        setSessionState({
            loading: true,
            clientSecret: null,
            checkoutUrl: null,
            error: null,
        });
    }

    useEffect(() => {
        let cancelledReq = false;

        apiFetch(`${PAYMENT_API}/api/stripe/demo-session`, null, {
            method: "POST",
            body: JSON.stringify({
                order_id: `DEMO-${mode.toUpperCase()}`,
                amount: 10.0,
                currency: "USD",
                ui_mode: mode,
                description: `Stripe ${mode} Demo`,
            }),
        })
            .then((res) => {
                if (!cancelledReq) {
                    setSessionState({
                        loading: false,
                        clientSecret: res.client_secret || null,
                        checkoutUrl: res.checkout_url || null,
                        error: null,
                    });
                }
            })
            .catch((err) => {
                if (!cancelledReq) {
                    setSessionState({
                        loading: false,
                        clientSecret: null,
                        checkoutUrl: null,
                        error: err.message,
                    });
                }
            });

        return () => {
            cancelledReq = true;
        };
    }, [mode]);

    const current = MODE_INFO[mode];

    return (
        <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-[#14191F] p-6 text-white sm:p-8">
                <h1 className="text-2xl font-extrabold">Stripe Checkout UI Modes</h1>
                <p className="mt-1 text-xs text-slate-300">
                    Compare all 4 Stripe Checkout UI modes side by side ($10.00 demo session).
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                    {Object.keys(MODE_INFO).map((m) => (
                        <button
                            key={m}
                            type="button"
                            onClick={() => handleSelectMode(m)}
                            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                                mode === m
                                    ? "bg-[#4E6B56] text-white shadow-sm"
                                    : "bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white"
                            }`}
                        >
                            {m}
                        </button>
                    ))}
                </div>
            </div>

            {cancelled && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
                    Hosted Checkout was cancelled. You can try paying again anytime.
                </div>
            )}

            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                        <h2 className="text-base font-extrabold text-slate-900">{current.label}</h2>
                        <p className="text-xs text-slate-500">{current.desc}</p>
                    </div>
                    <span className="rounded-full border border-[#D0E2D6] bg-[#EBF3EE] px-3 py-1 font-mono text-[11px] font-bold text-[#4E6B56]">
                        {current.badge}
                    </span>
                </div>

                {sessionState.error && (
                    <div className="rounded-2xl bg-red-50 p-4 text-xs text-red-700">
                        {sessionState.error}
                    </div>
                )}

                {sessionState.loading && (
                    <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-500">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#4E6B56] border-t-transparent" />
                        Creating Stripe Checkout Session...
                    </div>
                )}

                {!sessionState.loading && mode === "hosted_page" && sessionState.checkoutUrl && (
                    <div className="mx-auto max-w-md space-y-5 py-6 text-center">
                        <div className="rounded-2xl bg-[#f7f8fa] p-5 text-xs">
                            <div className="flex items-center justify-between">
                                <span className="text-slate-500">Demo Product</span>
                                <span className="font-bold text-slate-900">
                                    Stripe hosted_page Demo
                                </span>
                            </div>
                            <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/70 pt-2.5">
                                <span className="text-slate-500">Amount</span>
                                <span className="text-sm font-extrabold text-[#4E6B56]">
                                    USD 10.00
                                </span>
                            </div>
                        </div>

                        <p className="text-xs text-slate-500">
                            Clicking the button below redirects you to{" "}
                            <span className="font-mono font-semibold text-slate-700">
                                checkout.stripe.com
                            </span>{" "}
                            to complete the payment on Stripe&apos;s official checkout page.
                        </p>

                        <button
                            type="button"
                            onClick={() => {
                                window.location.href = sessionState.checkoutUrl;
                            }}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#4E6B56] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-[#4E6B56]/25 transition hover:bg-[#3E5645]"
                        >
                            <span>Pay USD 10.00 on Stripe Hosted Checkout</span>
                            <svg
                                className="h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2.2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                                />
                            </svg>
                        </button>
                    </div>
                )}

                {sessionState.clientSecret && mode === "embedded_page" && (
                    <StripeEmbeddedPage
                        key={sessionState.clientSecret}
                        clientSecret={sessionState.clientSecret}
                    />
                )}
                {sessionState.clientSecret && mode === "form" && (
                    <StripeCheckoutFormMode
                        key={sessionState.clientSecret}
                        clientSecret={sessionState.clientSecret}
                    />
                )}
                {sessionState.clientSecret && mode === "elements" && (
                    <StripeElementsMode
                        key={sessionState.clientSecret}
                        clientSecret={sessionState.clientSecret}
                        amountLabel="USD 10.00"
                    />
                )}
            </div>
        </div>
    );
}