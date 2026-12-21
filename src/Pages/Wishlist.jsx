import React from "react";
import { Link } from "react-router-dom";
import { FiHeart } from "react-icons/fi";
import { useWishlist } from "../Contexts/WishlistContext";
import { useCatalog } from "../hooks/useCatalog";
import ProductCard from "../Components/ProductCard";
import { EmptyState, PageLoader } from "../Components/ui";

const Wishlist = () => {
  const { wishlist, loading } = useWishlist();
  const { products } = useCatalog();
  // Wishlist rows lack stock and category; fill them in from the catalogue.
  const items = wishlist.map((w) => ({ ...products.find((p) => p.id === w.id), ...w }));

  if (loading) return <PageLoader label="Loading your wishlist…" />;

  return (
    <div className="container-x py-8 sm:py-10">
      <div className="mb-6 flex items-end justify-between gap-4 border-b border-neutral-200 pb-5">
        <h1 className="heading-display text-4xl">
          Wishlist {wishlist.length > 0 && <span className="text-neutral-400">({wishlist.length})</span>}
        </h1>
      </div>

      {wishlist.length === 0 ? (
        <EmptyState
          icon={FiHeart}
          title="Your wishlist is empty"
          text="Tap the heart on any product to save it here for later."
          action={<Link to="/products" className="btn btn-dark">Explore products</Link>}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
