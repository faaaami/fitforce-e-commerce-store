import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../Services/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const loadCart = useCallback(async () => {
    if (!localStorage.getItem("token")) return;
    try {
      const res = await api.get("/cart");
      setItems(res.data.data || []);
    } catch (err) {
      console.error("Cart load failed", err);
    } finally {
      setLoaded(true);
    }
  }, []);

  // Reload whenever the signed-in user changes (login, logout, account switch).
  useEffect(() => {
    if (!user) return;
    let alive = true;
    api
      .get("/cart")
      .then((res) => alive && setItems(res.data.data || []))
      .catch((err) => console.error("Cart load failed", err))
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, [user]);

  // Signed-out visitors have no server cart.
  const cart = user ? items : [];
  const loading = user ? !loaded : false;

  /** Adds a product; resolves to true on success. Requires a signed-in user. */
  const addToCart = async (product, quantity = 1) => {
    await api.post("/cart", { productId: product.id, quantity });
    await loadCart();
    return true;
  };

  const updateQuantity = async (cartItemId, quantity) => {
    if (quantity < 1) return removeFromCart(cartItemId);
    setItems((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, quantity } : item))
    );
    try {
      await api.put(`/cart/${cartItemId}`, { quantity });
    } finally {
      await loadCart();
    }
  };

  const increaseQty = (cartItemId, currentQty) =>
    updateQuantity(cartItemId, currentQty + 1);

  const decreaseQty = (cartItemId, currentQty) =>
    updateQuantity(cartItemId, currentQty - 1);

  const removeFromCart = async (cartItemId) => {
    await api.delete(`/cart/${cartItemId}`);
    setItems((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const clearCart = async () => {
    await api.delete("/cart/clear");
    setItems([]);
  };

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const isInCart = (productId) => cart.some((item) => item.productId === productId);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        itemCount,
        subtotal,
        isInCart,
        addToCart,
        updateQuantity,
        increaseQty,
        decreaseQty,
        removeFromCart,
        clearCart,
        loadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);
