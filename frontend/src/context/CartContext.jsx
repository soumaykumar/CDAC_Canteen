import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CART_KEY = "campusCraveCart";
const CartContext = createContext(null);

function loadCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  const changeQuantity = (item, delta) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev
          .map((c) =>
            c.id === item.id ? { ...c, quantity: c.quantity + delta } : c
          )
          .filter((c) => c.quantity > 0);
      }
      if (delta > 0) {
        return [
          ...prev,
          {
            id: item.id,
            name: item.name,
            category: item.category,
            price: item.price,
            imageKey: item.imageKey || "food",
            quantity: delta,
          },
        ];
      }
      return prev;
    });
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const replaceCart = (items) => {
    setCart(items);
  };

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const totalAmount = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value = {
    cart,
    totalItems,
    totalAmount,
    changeQuantity,
    removeItem,
    clearCart,
    replaceCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
