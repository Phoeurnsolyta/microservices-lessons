import { useEffect, useState } from "react";
import { CartContext } from "./useCart";

const CART_STORAGE_KEY = "istad_ecommerce_cart";

export function CartProvider({ children }) {
    const [items, setItems] = useState(() => {
        try {
            const saved = localStorage.getItem(CART_STORAGE_KEY);
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
        } catch {
            // ignore storage errors
        }
    }, [items]);

    function addToCart(product) {
        setItems((prev) => {
            const existing = prev.find((i) => i.productId === product.id);
            if (existing) {
                return prev.map((i) =>
                    i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
                );
            }
            return [
                ...prev,
                {
                    productId: product.id,
                    businessId: product.businessId,
                    productName: product.name,
                    price: Number(product.price),
                    quantity: 1,
                },
            ];
        });
    }

    function updateQuantity(productId, qty) {
        if (qty <= 0) {
            setItems((prev) => prev.filter((i) => i.productId !== productId));
            return;
        }
        setItems((prev) =>
            prev.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i))
        );
    }

    function clearCart() {
        setItems([]);
    }

    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const count = items.reduce((sum, i) => sum + i.quantity, 0);

    return (
        <CartContext.Provider value={{ items, addToCart, updateQuantity, clearCart, total, count }}>
            {children}
        </CartContext.Provider>
    );
}