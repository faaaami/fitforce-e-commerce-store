import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../Services/api";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      const res = await api.get("/wishlist");

      setWishlist(res.data.data || []);
    } catch (err) {
      console.log("Wishlist load failed", err);
    } finally {
      setLoading(false);
    }
  };

const toggleWishlist = async (product) => {
  try {

    const existingItem = wishlist.find(
      (item) => item.id === product.id
    );

    // REMOVE
    if (existingItem) {

      await api.delete(
        `/wishlist/${existingItem.wishlistId}`
      );

      setWishlist((prev) =>
        prev.filter(
          (item) => item.id !== product.id
        )
      );

      return false;
    }

    // ADD
    await api.post("/wishlist", {
      productId: product.id,
    });

    const res = await api.get("/wishlist");

    setWishlist(res.data.data || []);

    return true;

  } catch (err) {

    console.log(err);
    throw err;
  }
};

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        loading,
        loadWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);