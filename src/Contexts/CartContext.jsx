import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../Services/api";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      const res = await api.get("/cart");

      setCart(res.data.data || []);
    } catch (err) {
      console.log("Cart load failed", err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product) => {
    try {
      await api.post("/cart", {
        productId: product.id,
        quantity: 1,
      });

      await loadCart();
    } catch (err) {
      console.log(err);
    }
  };

  const decreaseQty = async (cartItemId, currentQty) => {
    try {
      if (currentQty <= 1) {
        await removeFromCart(cartItemId);
        return;
      }

      await api.put(`/cart/${cartItemId}`, {
        quantity: currentQty - 1,
      });

      await loadCart();
    } catch (err) {
      console.log(err);
    }
  };

  const increaseQty = async (cartItemId, currentQty) => {
    try {
      await api.put(`/cart/${cartItemId}`, {
        quantity: currentQty + 1,
      });

      await loadCart();
    } catch (err) {
      console.log(err);
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      await api.delete(`/cart/${cartItemId}`);

      setCart((prev) =>
        prev.filter((item) => item.id !== cartItemId)
      );
    } catch (err) {
      console.log(err);
    }
  };

  const clearCart = async () => {
    try {
      await api.delete("/cart/clear");

      setCart([]);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        addToCart,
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

export const useCart = () =>
  useContext(CartContext);