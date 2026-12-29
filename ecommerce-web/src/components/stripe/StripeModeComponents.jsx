import { useState } from "react";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import {
    CheckoutElementsProvider,
    CheckoutForm,
    CheckoutFormProvider,
    PaymentElement,
    useCheckoutElements,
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
export function StripeCheckoutFormMode({ clientSecret }) {
    return (
        <CheckoutFormProvider stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm />
        </CheckoutFormProvider>
    );
}

// Mode 3: elements
function ElementsInnerForm({ amountLabel }) {
    const state = useCheckoutElements();
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);

    if (state.type === "loading") {
        return <p className="text-sm text-gray-500">Loading Stripe Elements...</p>;
    }
    if (state.type === "error") {
        return <p className="text-sm text-red-600">{state.error.message}</p>;
    }

    const { checkout } = state;

    async function onSubmit(e) {
        e.preventDefault();
        if (!checkout.canConfirm) return;
        setSubmitting(true);
        setErrorMsg(null);

        const result = await checkout.confirm();
        if (result.type === "error") {
            setErrorMsg(result.error.message);
        }
        setSubmitting(false);
    }

    return (
        <form onSubmit={onSubmit} className="space-y-4">
            <PaymentElement />
            {errorMsg && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {errorMsg}
                </div>
            )}
            <button
                type="submit"
                disabled={submitting || !checkout.canConfirm}
                className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
                {submitting ? "Processing..." : `Pay ${amountLabel}`}
            </button>
        </form>
    );
}

export function StripeElementsMode({ clientSecret, amountLabel }) {
    return (
        <CheckoutElementsProvider
            stripe={stripePromise}
            options={{
                clientSecret,
                elementsOptions: {
                    appearance: {
                        theme: "stripe",
                        variables: {
                            colorPrimary: "#4f46e5",
                            borderRadius: "10px",
                        },
                    },
                },
            }}
        >
            <ElementsInnerForm amountLabel={amountLabel} />
        </CheckoutElementsProvider>
    );
}