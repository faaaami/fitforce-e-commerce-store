import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FiCheck, FiHeart, FiShoppingBag } from "react-icons/fi";

import { useCart } from "../Contexts/CartContext";
import { useWishlist } from "../Contexts/WishlistContext";
import { useAuthGate } from "../hooks/useAuthGate";
import { apiError, formatPrice, stockInfo } from "../utils/format";
import { Spinner } from "./ui";
import { RatingSummary } from "./Stars";

/** Wishlist heart used on cards and the product page. */
export const WishlistButton = ({ product, className = "" }) => {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const requireAuth = useAuthGate();
  const [busy, setBusy] = useState(false);
  const saved = isWishlisted(product.id);

  const toggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!requireAuth("Sign in to save items to your wishlist")) return;
    setBusy(true);
    try {
      const added = await toggleWishlist(product);
      toast.success(added ? "Saved to wishlist" : "Removed from wishlist");
    } catch (err) {
      toast.error(apiError(err, "Couldn't update your wishlist"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={`flex items-center justify-center rounded-full bg-white text-ink shadow-sm ring-1 ring-neutral-200 transition hover:ring-ink disabled:opacity-60 ${className}`}
    >
      <FiHeart className={`h-[18px] w-[18px] ${saved ? "fill-red-500 text-red-500" : ""}`} />
    </button>
  );
};

const ProductCard = ({ product }) => {
  const { addToCart, isInCart } = useCart();
  const requireAuth = useAuthGate();
  const [adding, setAdding] = useState(false);
  const stock = stockInfo(product.stock);
  const available = stock ? stock.available : true;
  const inCart = isInCart(product.id);

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!requireAuth("Sign in to add items to your cart")) return;
    setAdding(true);
    try {
      await addToCart(product);
      toast.success(`Added to cart: ${product.name}`);
    } catch (err) {
      toast.error(apiError(err, "Couldn't add to cart"));
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition-shadow hover:shadow-[0_8px_30px_-12px_rgba(0,0,0,0.25)]">
      <Link to={`/products/${product.id}`} className="relative block aspect-square overflow-hidden bg-surface">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain p-5 mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-neutral-400">No image</div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.isFeatured && <span className="badge bg-ink text-brand">Bestseller</span>}
          {stock && !stock.available && <span className="badge bg-white text-red-600 ring-1 ring-red-200">Sold out</span>}
        </div>
      </Link>

      <WishlistButton product={product} className="absolute right-3 top-3 h-9 w-9" />

      <div className="flex flex-1 flex-col p-4">
        {product.categoryName && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-500">{product.categoryName}</p>
        )}
        <h3 className="mt-1 text-sm font-medium leading-snug text-ink">
          <Link to={`/products/${product.id}`} className="line-clamp-2 hover:underline">
            {product.name}
          </Link>
        </h3>
        <RatingSummary rating={product.averageRating} count={product.reviewCount} className="mt-1.5" />

        <div className="mt-auto pt-3">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-lg font-bold text-ink">{formatPrice(product.price)}</p>
            {stock && stock.available && stock.label !== "In stock" && (
              <p className={`text-xs font-medium ${stock.tone}`}>{stock.label}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!available || adding}
            className={`btn btn-sm mt-3 w-full ${inCart ? "btn-outline" : "btn-dark"}`}
          >
            {adding ? (
              <Spinner className="h-4 w-4 border-neutral-500 border-t-white" />
            ) : !available ? (
              "Out of stock"
            ) : inCart ? (
              <>
                <FiCheck className="h-4 w-4" /> In cart · Add more
              </>
            ) : (
              <>
                <FiShoppingBag className="h-4 w-4" /> Add to cart
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
