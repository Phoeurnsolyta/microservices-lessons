import { useEffect, useRef, useState } from "react";
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AuthProvider } from "./store/AuthContext";
import { useAuth } from "./store/useAuth";
import { CartProvider } from "./store/CartContext";
import { useCart } from "./store/useCart";
import { ProductListPage } from "./pages/ProductListPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { CartCheckoutPage } from "./pages/CartCheckoutPage";
import { PaymentPage } from "./pages/PaymentPage";
import { OrderResultPage } from "./pages/OrderResultPage";
import { StripeModesDemoPage } from "./pages/StripeModesDemoPage";

const IAM_PROFILE_URL = import.meta.env.VITE_IAM_URL || "http://localhost:9000";

function PostLoginRedirect() {
    const { isAuthenticated, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading && isAuthenticated) {
            const savedPath = sessionStorage.getItem("post_login_redirect");
            if (savedPath) {
                sessionStorage.removeItem("post_login_redirect");
                navigate(savedPath, { replace: true });
            }
        }
    }, [loading, isAuthenticated, navigate]);

    return null;
}

function Navbar() {
    const { count } = useCart();
    const { user, isAuthenticated, loading, login, logout } = useAuth();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [avatarFailed, setAvatarFailed] = useState(false);
    const menuRef = useRef(null);

    const displayName = user?.name || user?.username || "Account";
    const initial = displayName.charAt(0).toUpperCase();

    const avatarUrl = user?.picture
        ? user.picture.startsWith("http")
            ? user.picture
            : `${IAM_PROFILE_URL}${user.picture}`
        : user?.sub
            ? `${IAM_PROFILE_URL}/api/media/avatars/${user.sub}`
            : null;

    useEffect(() => {
        setAvatarFailed(false);
    }, [user?.sub, user?.picture]);

    useEffect(() => {
        function handleOutside(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    const navLinkClass = (path) =>
        `rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            location.pathname === path
                ? "bg-[#EBF3EE] text-[#4E6B56]"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`;

    return (
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 shadow-2xs backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                {/* Brand (Exact match to ISTAD IAM Navbar) */}
                <Link to="/" className="flex items-center gap-3">
                    <img
                        src={`${IAM_PROFILE_URL}/istad-logo.png`}
                        alt="ISTAD Emblem"
                        className="h-10 w-10 rounded-full object-contain shadow-xs transition hover:scale-105"
                    />
                    <div>
                        <span className="block text-base font-bold leading-tight tracking-tight text-slate-900">
                            ISTAD STORE
                        </span>
                        <span className="text-[11px] font-semibold text-[#4E6B56]">
                            Curated Commerce & Payments
                        </span>
                    </div>
                </Link>

                {/* Center Navigation */}
                <nav className="hidden items-center gap-1.5 md:flex">
                    <Link to="/" className={navLinkClass("/")}>
                        Catalog
                    </Link>
                    <Link to="/stripe-modes" className={navLinkClass("/stripe-modes")}>
                        Stripe UI Modes
                    </Link>
                    <Link to="/cart" className={navLinkClass("/cart")}>
                        <span className="inline-flex items-center gap-1.5">
                            Bag
                            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#181B20] px-1.5 text-[10px] font-bold text-white">
                                {count}
                            </span>
                        </span>
                    </Link>
                </nav>

                {/* Right Actions (Exact match to ISTAD IAM Navbar profile pill) */}
                <div className="flex items-center gap-3">
                    <Link
                        to="/cart"
                        className="relative flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 md:hidden"
                        title="Bag"
                    >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        {count > 0 && (
                            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#4E6B56] px-1 text-[10px] font-bold text-white">
                                {count}
                            </span>
                        )}
                    </Link>

                    <div className="mx-1 hidden h-6 w-px bg-slate-200 sm:block" />

                    {!loading && !isAuthenticated && (
                        <button
                            type="button"
                            onClick={() => login()}
                            className="inline-flex items-center gap-2 rounded-full bg-[#4E6B56] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#4E6B56]/25 transition hover:bg-[#3E5645]"
                        >
                            Sign In
                        </button>
                    )}

                    {!loading && isAuthenticated && (
                        <div className="relative" ref={menuRef}>
                            <button
                                type="button"
                                onClick={() => setMenuOpen((prev) => !prev)}
                                className="flex items-center gap-3 rounded-full py-1 pl-1 pr-2 transition hover:bg-slate-100/80"
                            >
                                <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[#D0E2D6] bg-[#EBF3EE] text-sm font-bold text-[#4E6B56] shadow-2xs">
                                    {avatarUrl && !avatarFailed ? (
                                        <img
                                            src={avatarUrl}
                                            alt={displayName}
                                            onError={() => setAvatarFailed(true)}
                                            className="h-full w-full rounded-full object-cover"
                                        />
                                    ) : (
                                        <span>{initial}</span>
                                    )}
                                </div>
                                <div className="hidden text-left sm:block">
                                    <div className="text-xs font-bold leading-tight text-slate-800">
                                        {displayName}
                                    </div>
                                    <div className="mt-0.5 flex items-center gap-1.5">
                                        <span className="inline-flex items-center rounded-full border border-[#D0E2D6] bg-[#EBF3EE] px-2 py-0.5 text-[10px] font-bold text-[#4E6B56]">
                                            MEMBER
                                        </span>
                                        <span className="font-mono text-xs text-slate-400">
                                            @{user?.username || "user"}
                                        </span>
                                    </div>
                                </div>
                                <svg
                                    className={`h-3.5 w-3.5 text-slate-400 transition-transform ${menuOpen ? "rotate-180" : ""}`}
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2.5}
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {menuOpen && (
                                <div className="absolute right-0 z-30 mt-2 w-56 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xl shadow-slate-200/60">
                                    <div className="border-b border-slate-100 px-3 py-2">
                                        <p className="truncate text-xs font-bold text-slate-900">{displayName}</p>
                                        <p className="truncate text-[11px] text-slate-500">
                                            {user.email || `@${user.username}`}
                                        </p>
                                    </div>
                                    <a
                                        href={IAM_PROFILE_URL}
                                        onClick={() => setMenuOpen(false)}
                                        className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-[#EBF3EE] hover:text-[#4E6B56]"
                                    >
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                        Profile Dashboard
                                    </a>
                                    <Link
                                        to="/cart"
                                        onClick={() => setMenuOpen(false)}
                                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                                    >
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                        </svg>
                                        My Bag ({count})
                                    </Link>
                                    <div className="my-1 border-t border-slate-100" />
                                    <button
                                        type="button"
                                        onClick={logout}
                                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                    >
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                        </svg>
                                        Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

function Footer() {
    return (
        <footer className="mt-14 border-t border-slate-200/80 bg-white">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
                <p className="font-medium text-slate-600">
                    © {new Date().getFullYear()} ISTAD E-Commerce Platform
                </p>
                <div className="flex items-center gap-2">
                    <span className="rounded-full border border-[#D0E2D6] bg-[#EBF3EE] px-2.5 py-0.5 text-[10px] font-bold text-[#4E6B56]">
                        Bakong KHQR
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                        Stripe Payments
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                        IAM OAuth2 SSO
                    </span>
                </div>
            </div>
        </footer>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <BrowserRouter>
                    <PostLoginRedirect />
                    <div className="flex min-h-screen flex-col bg-[#f7f8fa]">
                        <Navbar />
                        <main className="flex-1">
                            <Routes>
                                <Route path="/" element={<ProductListPage />} />
                                <Route path="/products/:productId" element={<ProductDetailPage />} />
                                <Route path="/cart" element={<CartCheckoutPage />} />
                                <Route path="/checkout/:orderId" element={<PaymentPage />} />
                                <Route path="/orders/:orderId/result" element={<OrderResultPage />} />
                                <Route path="/stripe-modes" element={<StripeModesDemoPage />} />
                            </Routes>
                        </main>
                        <Footer />
                    </div>
                </BrowserRouter>
            </CartProvider>
        </AuthProvider>
    );
}