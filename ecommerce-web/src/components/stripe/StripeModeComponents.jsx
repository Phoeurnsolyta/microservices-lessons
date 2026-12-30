import { useState } from "react";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import {
    CheckoutElementsProvider,
    CheckoutForm,
    CheckoutFormProvider,
    PaymentElement,
    useCheckoutElements,
    useCheckoutForm,
} from "@stripe/react-stripe-js/checkout";
import { stripePromise } from "../../lib/stripe";

// Mode 1: embedded_page
export function StripeEmbeddedPage({ clientSecret }) {
    return (
        <EmbeddedCheckoutProvider stripe={stripePromise} options={{ clientSecret }}>
            <EmbeddedCheckout />
        </EmbeddedCheckoutProvider>
    );
}

// Mode 2: form
function CheckoutFormInner() {
    const state = useCheckoutForm();
    const [errorMsg, setErrorMsg] = useState(null);

    if (state.type === "loading") {
        return (
            <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#4E6B56] border-t-transparent" />
                Loading Stripe Checkout Form...
            </div>
        );
    }

    if (state.type === "error") {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {state.error.message}
            </div>
        );
    }

    const { checkout } = state;

    async function handleConfirm(event) {
        setErrorMsg(null);
        try {
            const result = await checkout.confirm({ formConfirmEvent: event });
            if (result.type === "error") {
                setErrorMsg(result.error.message);
            }
        } catch (err) {
            setErrorMsg(err.message || "Payment confirmation failed.");
        }
    }

    return (
        <div className="space-y-4">
            <CheckoutForm onConfirm={handleConfirm} />
            {errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    {errorMsg}
                </div>
            )}
        </div>
    );
}

export function StripeCheckoutFormMode({ clientSecret }) {
    return (
        <CheckoutFormProvider
            stripe={stripePromise}
            options={{
                clientSecret,
                appearance: {
                    theme: "stripe",
                    variables: {
                        colorPrimary: "#4E6B56",
                        borderRadius: "10px",
                    },
                },
            }}
        >
            <CheckoutFormInner />
        </CheckoutFormProvider>
    );
}

// Mode 3: elements
function ElementsInnerForm({ amountLabel, defaultEmail = "" }) {
    const state = useCheckoutElements();
    const [email, setEmail] = useState(defaultEmail);
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);

    if (state.type === "loading") {
        return (
            <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#4E6B56] border-t-transparent" />
                Loading Stripe Elements...
            </div>
        );
    }
    if (state.type === "error") {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {state.error.message}
            </div>
        );
    }

    const { checkout } = state;
    const effectiveEmail = email || checkout.email || "";

    async function handleEmailBlur() {
        if (!effectiveEmail.trim()) return;
        const res = await checkout.updateEmail(effectiveEmail.trim());
        if (res.type === "error") {
            setErrorMsg(res.error.message);
        } else {
            setErrorMsg(null);
        }
    }

    async function onSubmit(e) {
        e.preventDefault();
        setErrorMsg(null);

        if (!effectiveEmail.trim()) {
            setErrorMsg("Please enter your email address.");
            return;
        }

        setSubmitting(true);
        try {
            const emailRes = await checkout.updateEmail(effectiveEmail.trim());
            if (emailRes.type === "error") {
                setErrorMsg(emailRes.error.message);
                return;
            }

            const result = await checkout.confirm({ email: effectiveEmail.trim() });
            if (result.type === "error") {
                setErrorMsg(result.error.message);
            }
        } catch (err) {
            setErrorMsg(err.message || "Payment confirmation failed.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={onSubmit} className="space-y-4">
            <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Email
                </label>
                <input
                    type="email"
                    required
                    value={effectiveEmail}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={handleEmailBlur}
                    placeholder="customer@example.com"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#4E6B56] focus:outline-none focus:ring-2 focus:ring-[#4E6B56]/15"
                />
            </div>

            <PaymentElement />

            {errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    {errorMsg}
                </div>
            )}

            <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#4E6B56] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3E5645] disabled:opacity-50"
            >
                {submitting ? "Processing..." : `Pay ${amountLabel}`}
            </button>
        </form>
    );
}

export function StripeElementsMode({ clientSecret, amountLabel, defaultEmail = "" }) {
    return (
        <CheckoutElementsProvider
            stripe={stripePromise}
            options={{
                clientSecret,
                elementsOptions: {
                    appearance: {
                        theme: "stripe",
                        variables: {
                            colorPrimary: "#4E6B56",
                            borderRadius: "10px",
                        },
                    },
                },
            }}
        >
            <ElementsInnerForm amountLabel={amountLabel} defaultEmail={defaultEmail} />
        </CheckoutElementsProvider>
    );
}