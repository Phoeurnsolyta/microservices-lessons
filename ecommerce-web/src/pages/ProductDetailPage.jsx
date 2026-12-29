import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../lib/api";
import { useCart } from "../store/useCart";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export function ProductDetailPage({ accessToken = null }) {
    const { productId } = useParams();
    const { addToCart } = useCart();
    const [product, setProduct] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;
        apiFetch(`${API_BASE}/api/products/${productId}`, accessToken)
            .then((res) => {
                if (!cancelled) setProduct(res.data ?? res);
            })
            .catch((err) => {
                if (!cancelled) setError(err.message);
            });
        return () => {
            cancelled = true;
        };
    }, [productId, accessToken]);

    if (error) return <div className="p-6 text-red-600">{error}</div>;
    if (!product) return <div className="p-6 text-gray-500">Loading product...</div>;

    return (
        <div className="mx-auto max-w-2xl space-y-4 p-6">
            <Link to="/" className="text-sm text-indigo-600 hover:underline">
                &larr; Back to Products
            </Link>
            <div className="space-y-4 rounded-xl border bg-white p-6">
                <h1 className="text-2xl font-bold">{product.name}</h1>
                <p className="text-gray-600">{product.description}</p>
                <p className="text-2xl font-bold text-indigo-600">${Number(product.price).toFixed(2)}</p>
                <button
                    onClick={() => addToCart(product)}
                    className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700"
                >
                    Add to Cart
                </button>
            </div>
        </div>
    );
}