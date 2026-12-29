import { useState } from "react";
import { CartContext } from "./useCart";

export function CartProvider({ children }) {
    const [items, setItems] = useState([]);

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