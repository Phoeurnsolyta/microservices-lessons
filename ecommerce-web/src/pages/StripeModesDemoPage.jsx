import { useEffect, useState } from "react";
import {
    StripeCheckoutFormMode,
    StripeElementsMode,
    StripeEmbeddedPage,
} from "../components/stripe/StripeModeComponents";
import { apiFetch } from "../lib/api";

const PAYMENT_API = import.meta.env.VITE_PAYMENT_API_URL || "http://localhost:8000";

export function StripeModesDemoPage() {
    const [mode, setMode] = useState("embedded_page");
    const [sessionState, setSessionState] = useState({
        loading: true,
        clientSecret: null,
        error: null,
    });

    function handleSelectMode(nextMode) {
        if (nextMode === mode) return;
        setMode(nextMode);
        setSessionState({ loading: true, clientSecret: null, error: null });
    }

    useEffect(() => {
        let cancelled = false;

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
                if (!cancelled) {
                    setSessionState({
                        loading: false,
                        clientSecret: res.client_secret,
                        error: null,
                    });
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setSessionState({
                        loading: false,
                        clientSecret: null,
                        error: err.message,
                    });
                }
            });

        return () => {
            cancelled = true;
        };
    }, [mode]);

    return (
        <div className="mx-auto max-w-3xl space-y-6 p-6">
            <h1 className="text-2xl font-bold">Stripe UI Modes Demo (2026-03-25.dahlia)</h1>
            <div className="flex gap-2">
                {["embedded_page", "form", "elements"].map((m) => (
                    <button
                        key={m}
                        onClick={() => handleSelectMode(m)}
                        className={`rounded-lg border px-4 py-2 font-medium ${
                            mode === m ? "border-indigo-600 bg-indigo-600 text-white" : "bg-white"
                        }`}
                    >
                        {m}
                    </button>
                ))}
            </div>

            {sessionState.error && (
                <div className="rounded-lg bg-red-50 p-3 text-red-700">{sessionState.error}</div>
            )}
            {sessionState.loading && <p className="text-gray-500">Creating Checkout Session...</p>}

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
    );
}