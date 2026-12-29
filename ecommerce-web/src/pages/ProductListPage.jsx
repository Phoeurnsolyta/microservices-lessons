import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../lib/api";
import { useCart } from "../store/useCart";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export function ProductListPage({ accessToken = null }) {
    const { addToCart } = useCart();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;
        apiFetch(`${API_BASE}/api/products`, accessToken)
            .then((res) => {
                if (!cancelled) {
                    setProducts(Array.isArray(res) ? res : res.data || res.content || []);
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
    }, [accessToken]);

    if (loading) return <div className="p-6 text-gray-500">Loading products...</div>;
    if (error) return <div className="p-6 text-red-600">Failed to load products: {error}</div>;

    return (
        <div className="mx-auto max-w-5xl p-6">
            <h1 className="mb-6 text-2xl font-bold">Products</h1>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                    <div key={product.id} className="flex flex-col justify-between rounded-xl border bg-white p-5">
                        <div className="space-y-2">
                            <Link
                                to={`/products/${product.id}`}
                                className="text-lg font-semibold hover:text-indigo-600"
                            >
                                {product.name}
                            </Link>
                            {product.description && (
                                <p className="text-sm text-gray-600">{product.description}</p>
                            )}
                            <p className="text-xl font-bold text-indigo-600">
                                ${Number(product.price).toFixed(2)}
                            </p>
                        </div>
                        <button
                            onClick={() => addToCart(product)}
                            className="mt-4 w-full rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700"
                        >
                            Add to Cart
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}