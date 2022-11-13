import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DEFAULT_DELIVERY_FEE } from "../lib/money";

const STORAGE_KEY = "foodpalace.cart.v1";
const MAX_QUANTITY = 20;

const CartContext = createContext(null);

function isCartLine(line) {
  return (
    line &&
    typeof line.slug === "string" &&
    typeof line.name === "string" &&
    Number.isInteger(line.amount) &&
    line.amount > 0 &&
    Number.isInteger(line.quantity) &&
    line.quantity > 0
  );
}

function readStoredCart() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isCartLine) : [];
  } catch {
    return [];
  }
}

function toLine(product, quantity) {
  return {
    slug: product.slug,
    name: product.name ?? product.title,
    description: product.description ?? "",
    amount: product.amount,
    image: product.image,
    quantity,
  };
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart);
  const [deliveryFee, setDeliveryFee] = useState(DEFAULT_DELIVERY_FEE);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage can be unavailable (private mode); the cart still works in memory.
    }
  }, [items]);

  function addItem(product, quantity = 1) {
    if (!product?.slug || !Number.isInteger(product.amount)) return;
    setItems((current) => {
      const existing = current.find((line) => line.slug === product.slug);
      if (existing) {
        return current.map((line) =>
          line.slug === product.slug
            ? {
                ...line,
                quantity: Math.min(line.quantity + quantity, MAX_QUANTITY),
              }
            : line,
        );
      }
      return [
        ...current,
        toLine(product, Math.min(Math.max(quantity, 1), MAX_QUANTITY)),
      ];
    });
  }

  function increment(slug) {
    setItems((current) =>
      current.map((line) =>
        line.slug === slug
          ? { ...line, quantity: Math.min(line.quantity + 1, MAX_QUANTITY) }
          : line,
      ),
    );
  }

  function decrement(slug) {
    setItems((current) =>
      current
        .map((line) =>
          line.slug === slug ? { ...line, quantity: line.quantity - 1 } : line,
        )
        .filter((line) => line.quantity > 0),
    );
  }

  function removeItem(slug) {
    setItems((current) => current.filter((line) => line.slug !== slug));
  }

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const subtotal = useMemo(
    () => items.reduce((sum, line) => sum + line.amount * line.quantity, 0),
    [items],
  );

  const count = useMemo(
    () => items.reduce((sum, line) => sum + line.quantity, 0),
    [items],
  );

  const total = items.length > 0 ? subtotal + deliveryFee : 0;

  const value = {
    items,
    count,
    subtotal,
    deliveryFee,
    total,
    addItem,
    increment,
    decrement,
    removeItem,
    clearCart,
    setDeliveryFee,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside a CartProvider");
  }
  return context;
}
