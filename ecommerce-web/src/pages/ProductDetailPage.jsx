import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../lib/api";
import { useCart } from "../store/useCart";
import { getProductMeta } from "../lib/productVisuals";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export function ProductDetailPage({ accessToken = null }) {
    const { productId } = useParams();
    const { addToCart } = useCart();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [addedNotice, setAddedNotice] = useState(false);

    useEffect(() => {
        let cancelled = false;
        apiFetch(`${API_BASE}/api/products/${productId}`, accessToken)
            .then((res) => {
                if (!cancelled) {
                    setProduct(res.data ?? res);
                    setLoading(false);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err.message);
                    setLoading(false);
                }
            });
        return () => {
            cancelled = true;
        };
    }, [productId, accessToken]);

    function handleAdd() {
        addToCart(product);
        setAddedNotice(true);
        setTimeout(() => setAddedNotice(false), 1800);
    }

    if (loading) {
        return (
            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
                <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                    {error}
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="mx-auto max-w-5xl px-4 py-8 text-center text-xs text-slate-500 sm:px-6">
                Product not found.
            </div>
        );
    }

    const meta = getProductMeta(product);

    return (
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
            <Link
                to="/"
                className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#4E6B56]"
            >
                <span>&larr;</span> Back to Catalog
            </Link>

            <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-2">
                <div className="relative flex min-h-80 items-center justify-center bg-[#F8F7F4] p-8">
                    <span className="absolute left-4 top-4 rounded-full border border-[#D0E2D6] bg-[#EBF3EE] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#4E6B56]">
                        {meta.category}
                    </span>
                    <img
                        src={meta.image}
                        alt={product.name}
                        className="max-h-80 w-full rounded-2xl object-cover shadow-sm"
                    />
                </div>

                <div className="flex flex-col justify-between p-7">
                    <div className="space-y-3.5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                ISTAD Curated
                            </span>
                            {typeof product.quantity === "number" && (
                                <span className="rounded-full border border-[#D0E2D6] bg-[#EBF3EE] px-2.5 py-0.5 text-[10px] font-bold text-[#4E6B56]">
                                    {product.quantity} in stock
                                </span>
                            )}
                        </div>

                        <h1 className="text-xl font-bold uppercase tracking-wide text-slate-900">
                            {product.name}
                        </h1>

                        <p className="text-2xl font-bold text-[#4E6B56]">
                            ${Number(product.price).toFixed(2)}
                        </p>

                        <p className="text-xs leading-relaxed text-slate-600">
                            {product.description || "Carefully curated product available for immediate dispatch."}
                        </p>

                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <div className="rounded-xl bg-[#f7f8fa] p-3 ring-1 ring-slate-200/70">
                                <p className="text-xs font-bold text-slate-800">Bakong KHQR</p>
                                <p className="text-[11px] text-slate-500">Scan with any KH bank app</p>
                            </div>
                            <div className="rounded-xl bg-[#f7f8fa] p-3 ring-1 ring-slate-200/70">
                                <p className="text-xs font-bold text-slate-800">Stripe Secured</p>
                                <p className="text-[11px] text-slate-500">Cards, Link & 3DS verified</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-7 space-y-2.5">
                        {addedNotice && (
                            <div className="rounded-xl border border-[#D0E2D6] bg-[#EBF3EE] px-3 py-2 text-center text-xs font-bold text-[#4E6B56]">
                                Added to your bag!
                            </div>
                        )}
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={handleAdd}
                                className="flex-1 rounded-2xl border border-slate-300 bg-white py-3 text-xs font-bold uppercase tracking-wider text-slate-800 transition hover:border-[#4E6B56] hover:text-[#4E6B56]"
                            >
                                Add to Bag
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    addToCart(product);
                                    navigate("/cart");
                                }}
                                className="flex-1 rounded-2xl bg-[#4E6B56] py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-[#4E6B56]/25 transition hover:bg-[#3E5645]"
                            >
                                Buy Now
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}