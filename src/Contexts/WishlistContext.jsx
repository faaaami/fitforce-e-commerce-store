import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../Services/api";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const fetchWishlist = async () => {
    const res = await api.get("/wishlist");
    return res.data.data || [];
  };

  // Reload whenever the signed-in user changes.
  useEffect(() => {
    if (!user) return;
    let alive = true;
    api
      .get("/wishlist")
      .then((res) => alive && setItems(res.data.data || []))
      .catch((err) => console.error("Wishlist load failed", err))
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, [user]);

  const wishlist = user ? items : [];
  const loading = user ? !loaded : false;

  const isWishlisted = (productId) => wishlist.some((item) => item.id === productId);

  const loadWishlist = async () => {
    setItems(await fetchWishlist());
  };

  /** Adds or removes a product; resolves to true when it was added. */
  const toggleWishlist = async (product) => {
    const existing = wishlist.find((item) => item.id === product.id);

    if (existing) {
      await api.delete(`/wishlist/${existing.wishlistId}`);
      setItems((prev) => prev.filter((item) => item.id !== product.id));
      return false;
    }

    await api.post("/wishlist", { productId: product.id });
    setItems(await fetchWishlist());
    return true;
  };

  return (
    <WishlistContext.Provider
      value={{ wishlist, loading, isWishlisted, toggleWishlist, loadWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useWishlist = () => useContext(WishlistContext);
