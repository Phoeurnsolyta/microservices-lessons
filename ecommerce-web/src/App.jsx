import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { CartProvider} from "./store/CartContext";
import { ProductListPage } from "./pages/ProductListPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { CartCheckoutPage } from "./pages/CartCheckoutPage";
import { PaymentPage } from "./pages/PaymentPage";
import { OrderResultPage } from "./pages/OrderResultPage";
import { StripeModesDemoPage } from "./pages/StripeModesDemoPage";
import { useCart } from "./store/useCart";

function Navbar() {
  const { count } = useCart();
  return (
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-lg font-bold text-indigo-600">
            ISTAD E-Commerce
          </Link>
          <nav className="flex items-center gap-5 text-sm font-medium">
            <Link to="/" className="hover:text-indigo-600">Products</Link>
            <Link to="/stripe-modes" className="hover:text-indigo-600">Stripe UI Modes</Link>
            <Link to="/cart" className="hover:text-indigo-600">
              Cart ({count})
            </Link>
            {/* Logs in via Gateway BFF OAuth2 (IAM on 9000) */}
            <a
                href="/oauth2/authorization/front-bff-client"
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-white hover:bg-indigo-700"
            >
              Login
            </a>
          </nav>
        </div>
      </header>
  );
}

export default function App() {
  return (
      <CartProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-gray-50">
            <Navbar />
            <Routes>
              <Route path="/" element={<ProductListPage />} />
              <Route path="/products/:productId" element={<ProductDetailPage />} />
              <Route path="/cart" element={<CartCheckoutPage />} />
              <Route path="/checkout/:orderId" element={<PaymentPage />} />
              <Route path="/orders/:orderId/result" element={<OrderResultPage />} />
              <Route path="/stripe-modes" element={<StripeModesDemoPage />} />
            </Routes>
          </div>
        </BrowserRouter>
      </CartProvider>
  );
}