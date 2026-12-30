import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../lib/api";
import { useCart } from "../store/useCart";
import { useAuth } from "../store/useAuth";
import { getProductMeta, PRODUCT_CATEGORIES } from "../lib/productVisuals";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export function ProductListPage({ accessToken = null }) {
    const { items, addToCart, updateQuantity, clearCart, total, count } = useCart();
    const { isAuthenticated, login } = useAuth();
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All products");
    const [wishlist, setWishlist] = useState(() => new Set());

    useEffect(() => {
        let cancelled = false;
        apiFetch(`${API_BASE}/api/products`, accessToken)
            .then((res) => {
                if (!cancelled) {
                    const list = Array.isArray(res) ? res : res.data || res.content || [];
                    setProducts(list);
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

    const enrichedProducts = useMemo(
        () =>
            products.map((p) => ({
                ...p,
                ...getProductMeta(p),
            })),
        [products]
    );

    const filteredProducts = useMemo(() => {
        return enrichedProducts.filter((p) => {
            const matchesCategory =
                selectedCategory === "All products" || p.category === selectedCategory;
            const q = search.trim().toLowerCase();
            const matchesQuery =
                !q ||
                p.name?.toLowerCase().includes(q) ||
                p.description?.toLowerCase().includes(q) ||
                p.category?.toLowerCase().includes(q);
            return matchesCategory && matchesQuery;
        });
    }, [enrichedProducts, selectedCategory, search]);

    function toggleWishlist(id) {
        setWishlist((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    }

    function getCartQty(productId) {
        return items.find((i) => i.productId === productId)?.quantity || 0;
    }

    function handleContinueCheckout() {
        if (items.length === 0) return;
        if (!isAuthenticated) {
            login("/cart");
            return;
        }
        navigate("/cart");
    }

    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {/* Minimal Sage-Charcoal Hero Section */}
            <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-[#181B20] via-[#223028] to-[#3E5645] px-7 py-8 text-white shadow-lg shadow-slate-900/10 sm:px-10 sm:py-10">
                {/* Soft Decorative Sage Glow Orbs */}
                <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-[#74A489]/25 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-[#4E6B56]/30 blur-3xl" />

                <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    {/* Short, Clean Headline */}
                    <div className="space-y-1.5">
                        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                            Shop Simply.
                        </h1>
                        <p className="text-xs text-[#D0E2D6]">
                            Curated favorites · Instant Bakong KHQR & Stripe checkout.
                        </p>
                    </div>

                    {/* Crisp White Search Pill with Visible Search Icon */}
                    <div className="relative w-full lg:max-w-sm">
                        <svg
                            className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#4E6B56]"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2.3}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                            />
                        </svg>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search here..."
                            className="w-full rounded-full bg-white py-3 pl-11 pr-10 text-xs font-medium text-slate-800 placeholder-slate-400 shadow-md shadow-black/15 transition focus:outline-none focus:ring-2 focus:ring-[#9FC3AF]"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                aria-label="Clear search"
                                className="absolute right-3 top-1/2 z-10 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Two-Column Main Workspace */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                {/* LEFT COLUMN */}
                <div className="space-y-5 lg:col-span-8 xl:col-span-9">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                            {PRODUCT_CATEGORIES.map((cat) => {
                                const active = selectedCategory === cat;
                                return (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                                            active
                                                ? "bg-[#181B20] text-white shadow-sm"
                                                : "border border-slate-200 bg-white text-slate-600 hover:border-[#4E6B56]/40 hover:text-[#4E6B56]"
                                        }`}
                                    >
                                        {cat}
                                    </button>
                                );
                            })}
                        </div>
                        <span className="text-xs font-medium text-slate-400">
                            {filteredProducts.length} {filteredProducts.length === 1 ? "item" : "items"}
                        </span>
                    </div>

                    {loading && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {[1, 2, 3, 4, 5, 6].map((n) => (
                                <div
                                    key={n}
                                    className="h-92 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                                >
                                    <div className="h-4 w-2/3 rounded bg-slate-100" />
                                    <div className="mt-2 h-3 w-1/4 rounded bg-slate-100" />
                                    <div className="mt-4 h-44 rounded-2xl bg-slate-100" />
                                    <div className="mt-4 h-3 w-full rounded bg-slate-100" />
                                    <div className="mt-4 h-9 rounded-xl bg-slate-100" />
                                </div>
                            ))}
                        </div>
                    )}

                    {error && (
                        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                            Failed to load products: {error}
                        </div>
                    )}

                    {!loading && !error && filteredProducts.length === 0 && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                            <p className="text-sm font-bold text-slate-700">No matching products found.</p>
                            <p className="mt-1 text-xs text-slate-400">
                                Try selecting another category or clearing your search.
                            </p>
                        </div>
                    )}

                    {!loading && !error && filteredProducts.length > 0 && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {filteredProducts.map((product) => {
                                const qty = getCartQty(product.id);
                                const wished = wishlist.has(product.id);

                                return (
                                    <article
                                        key={product.id}
                                        className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#D0E2D6] hover:shadow-md"
                                    >
                                        {/* Top Editorial Header */}
                                        <div className="p-4 pb-2.5">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <Link
                                                        to={`/products/${product.id}`}
                                                        className="block truncate text-sm font-bold uppercase tracking-wide text-slate-900 transition group-hover:text-[#4E6B56]"
                                                    >
                                                        {product.name}
                                                    </Link>
                                                    <p className="mt-0.5 text-sm font-bold text-[#4E6B56]">
                                                        ${Number(product.price).toFixed(2)}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => toggleWishlist(product.id)}
                                                    aria-label="Save item"
                                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-[#EBF3EE] hover:text-[#4E6B56]"
                                                >
                                                    <svg
                                                        className={`h-4 w-4 ${wished ? "fill-[#181B20] text-[#181B20]" : ""}`}
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        strokeWidth={1.8}
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                                                        />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>

                                        {/* Center Image Stage */}
                                        <Link
                                            to={`/products/${product.id}`}
                                            className="relative mx-4 flex h-44 items-center justify-center overflow-hidden rounded-xl bg-[#F8F7F4]"
                                        >
                                            {typeof product.quantity === "number" && (
                                                <span className="absolute left-2.5 top-2.5 z-10 rounded-full border border-[#D0E2D6] bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#4E6B56]">
                                                    {product.quantity} Stock
                                                </span>
                                            )}
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            />
                                        </Link>

                                        {/* Strictly 1-Line Description + Action Bar */}
                                        <div className="flex flex-1 flex-col justify-between p-4 pt-3">
                                            <p
                                                title={product.description}
                                                className="truncate text-xs text-slate-500"
                                            >
                                                {product.description || "Curated quality product available now."}
                                            </p>

                                            <div className="mt-3.5">
                                                {qty === 0 ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => addToCart(product)}
                                                        className="w-full rounded-xl bg-[#181B20] py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#4E6B56]"
                                                    >
                                                        Add to Bag
                                                    </button>
                                                ) : (
                                                    <div className="flex items-center justify-between rounded-xl bg-[#4E6B56] px-2 py-1.5 text-white shadow-sm shadow-[#4E6B56]/25">
                                                        <button
                                                            type="button"
                                                            onClick={() => updateQuantity(product.id, qty - 1)}
                                                            className="flex h-7 w-8 items-center justify-center rounded-lg text-sm font-bold transition hover:bg-white/15"
                                                        >
                                                            −
                                                        </button>
                                                        <span className="text-xs font-bold">{qty}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => updateQuantity(product.id, qty + 1)}
                                                            className="flex h-7 w-8 items-center justify-center rounded-lg text-sm font-bold transition hover:bg-white/15"
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* RIGHT STICKY SIDEBAR: Order Details */}
                <aside className="lg:sticky lg:top-20 lg:col-span-4 xl:col-span-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">Order Details</h2>
                                <p className="text-xs text-slate-400">
                                    {count} {count === 1 ? "item" : "items"} in your bag
                                </p>
                            </div>
                            {items.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearCart}
                                    className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                >
                                    Clear
                                </button>
                            )}
                        </div>

                        {items.length === 0 ? (
                            <div className="py-10 text-center">
                                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#EBF3EE] text-[#4E6B56]">
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                    </svg>
                                </div>
                                <p className="text-xs font-bold text-slate-700">Your bag is empty</p>
                                <p className="mt-1 text-[11px] text-slate-400">
                                    Select items from the catalog to start an order.
                                </p>
                            </div>
                        ) : (
                            <>
                                <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto py-2">
                                    {items.map((item) => {
                                        const meta = getProductMeta({ name: item.productName });
                                        return (
                                            <li key={item.productId} className="flex items-center gap-3 py-3">
                                                <img
                                                    src={meta.image}
                                                    alt={item.productName}
                                                    className="h-12 w-12 shrink-0 rounded-xl bg-[#F8F7F4] object-cover ring-1 ring-slate-200/70"
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-xs font-bold text-slate-800">
                                                        {item.productName}
                                                    </p>
                                                    <p className="text-xs font-semibold text-[#4E6B56]">
                                                        ${(item.price * item.quantity).toFixed(2)}
                                                    </p>
                                                    <div className="mt-1 inline-flex items-center gap-2 rounded-lg bg-[#EEF2F6] px-1.5 py-0.5 text-xs">
                                                        <button
                                                            type="button"
                                                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                                            className="px-1 font-bold text-slate-600 hover:text-slate-900"
                                                        >
                                                            −
                                                        </button>
                                                        <span className="min-w-4 text-center text-[11px] font-bold text-slate-800">
                                                            {item.quantity}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                                            className="px-1 font-bold text-slate-600 hover:text-slate-900"
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => updateQuantity(item.productId, 0)}
                                                    aria-label="Remove item"
                                                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                                >
                                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>

                                <div className="mt-3 space-y-2 border-t border-slate-100 pt-3.5 text-xs">
                                    <div className="flex justify-between text-slate-500">
                                        <span>Subtotal</span>
                                        <span className="font-semibold text-slate-700">${total.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-slate-500">
                                        <span>Delivery</span>
                                        <span className="font-semibold text-[#4E6B56]">Free</span>
                                    </div>
                                    <div className="flex items-baseline justify-between border-t border-slate-100 pt-3">
                                        <span className="text-sm font-bold text-slate-900">Total</span>
                                        <span className="text-lg font-bold text-slate-900">
                                            ${total.toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleContinueCheckout}
                                    className="mt-4 w-full rounded-2xl bg-[#4E6B56] py-3 text-xs font-bold text-white shadow-md shadow-[#4E6B56]/25 transition hover:bg-[#3E5645]"
                                >
                                    {isAuthenticated ? "Continue to Checkout" : "Sign In & Checkout"}
                                </button>
                            </>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    );
}