import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiCreditCard, FiPackage, FiShield, FiShoppingBag, FiTruck } from "react-icons/fi";

import api from "../Services/api";
import { useCart } from "../Contexts/CartContext";
import { useAuthGate } from "../hooks/useAuthGate";
import { useCatalog } from "../hooks/useCatalog";
import { categoryUrl, invalidateProducts } from "../Services/catalog";
import { apiError, formatPrice, stockInfo } from "../utils/format";
import { WishlistButton } from "../Components/ProductCard";
import ProductRail from "../Components/ProductRail";
import Reviews from "../Components/Reviews";
import { StarRating } from "../Components/Stars";
import { Breadcrumbs, EmptyState, PageLoader, QuantityStepper, SectionHeader, Spinner } from "../Components/ui";

const MAX_QTY = 10;

const Perk = ({ icon: Icon, title, text }) => (
  <li className="flex gap-3">
    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-ink" strokeWidth={1.6} />
    <div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="text-[13px] text-neutral-500">{text}</p>
    </div>
  </li>
);

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const requireAuth = useAuthGate();
  const { products } = useCatalog();

  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState("loading");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let alive = true;
    setStatus("loading");
    setQuantity(1);
    api
      .get(`/product/${id}`)
      .then((res) => {
        if (!alive) return;
        setProduct(res.data.data);
        setStatus(res.data.data ? "ready" : "missing");
      })
      .catch(() => alive && setStatus("missing"));
    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => {
    if (product) document.title = `${product.name} | FitForce`;
    return () => {
      document.title = "FitForce — Sports Nutrition & Supplements";
    };
  }, [product]);

  // Keep the rating under the title in step with the reviews section.
  const handleSummary = useCallback(({ averageRating, reviewCount }) => {
    setProduct((p) => {
      if (!p || (p.averageRating === averageRating && p.reviewCount === reviewCount)) return p;
      invalidateProducts();
      return { ...p, averageRating, reviewCount };
    });
  }, []);

  const related = useMemo(
    () => (product ? products.filter((p) => p.categoryName === product.categoryName && p.id !== product.id) : []),
    [products, product]
  );

  if (status === "loading") return <PageLoader label="Loading product…" />;

  if (status === "missing" || !product) {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon={FiPackage}
          title="Product not found"
          text="This product may have been removed or the link is wrong."
          action={<Link to="/products" className="btn btn-dark">Browse products</Link>}
        />
      </div>
    );
  }

  const stock = stockInfo(product.stock);
  const available = product.stock > 0;
  const maxQty = Math.max(1, Math.min(MAX_QTY, product.stock));

  const handleAddToCart = async () => {
    if (!requireAuth("Sign in to add items to your cart")) return;
    setAdding(true);
    try {
      await addToCart(product, quantity);
      toast.success(
        <span>
          Added to cart. <Link to="/cart" className="font-semibold underline">View cart</Link>
        </span>
      );
    } catch (err) {
      toast.error(apiError(err, "Couldn't add to cart"));
    } finally {
      setAdding(false);
    }
  };

  // Buy now skips the cart: checkout receives this product and quantity only.
  const handleBuyNow = () => {
    if (!requireAuth("Sign in to buy this product")) return;
    navigate("/checkout", { state: { productId: product.id, quantity } });
  };

  return (
    <>
      <div className="container-x pb-28 pt-6 sm:pt-8 lg:pb-16">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/" },
            { label: product.categoryName || "Shop", to: product.categoryName ? categoryUrl(product.categoryName) : "/products" },
            { label: product.name },
          ]}
        />

        <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-14">
          {/* Image */}
          <div className="relative">
            <div className="sticky top-36 flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-surface">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="h-full w-full object-contain p-10 mix-blend-multiply sm:p-14" />
              ) : (
                <span className="text-neutral-400">No image</span>
              )}
              {product.isFeatured && <span className="badge absolute left-4 top-4 bg-ink text-brand">Bestseller</span>}
              <WishlistButton product={product} className="absolute right-4 top-4 h-11 w-11" />
            </div>
          </div>

          {/* Buy box */}
          <div>
            {product.categoryName && (
              <Link to={categoryUrl(product.categoryName)} className="eyebrow hover:text-ink">
                {product.categoryName}
              </Link>
            )}
            <h1 className="mt-2 text-2xl font-semibold leading-tight text-ink sm:text-3xl">{product.name}</h1>

            <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-ink">
              {product.reviewCount > 0 ? (
                <>
                  <StarRating value={product.averageRating} />
                  <span className="font-semibold text-ink">{Number(product.averageRating).toFixed(1)}</span>
                  <span className="underline underline-offset-2">
                    {product.reviewCount} review{product.reviewCount > 1 ? "s" : ""}
                  </span>
                </>
              ) : (
                <span className="underline underline-offset-2">No reviews yet</span>
              )}
            </a>

            <div className="mt-5 flex items-baseline gap-3">
              <p className="text-3xl font-bold text-ink">{formatPrice(product.price)}</p>
              <p className="text-xs text-neutral-500">Inclusive of all taxes</p>
            </div>

            {stock && (
              <p className={`mt-3 flex items-center gap-2 text-sm font-semibold ${stock.tone}`}>
                <span className={`h-2 w-2 rounded-full ${available ? (product.stock <= 10 ? "bg-amber-500" : "bg-emerald-500") : "bg-red-500"}`} />
                {stock.label}
              </p>
            )}

            <div className="mt-7 border-t border-neutral-200 pt-6">
              {available ? (
                <>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-neutral-700">Quantity</span>
                    <QuantityStepper
                      value={quantity}
                      max={maxQty}
                      onDecrease={() => setQuantity((q) => Math.max(1, q - 1))}
                      onIncrease={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    />
                  </div>
                  <div className="mt-5 hidden gap-3 sm:grid sm:grid-cols-2">
                    <button type="button" onClick={handleAddToCart} disabled={adding} className="btn btn-lg btn-outline">
                      {adding ? <Spinner className="h-4 w-4" /> : <FiShoppingBag className="h-4 w-4" />} Add to cart
                    </button>
                    <button type="button" onClick={handleBuyNow} className="btn btn-lg btn-primary">
                      Buy now
                    </button>
                  </div>
                </>
              ) : (
                <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
                  This product is out of stock. Save it to your wishlist and check back soon.
                </div>
              )}
            </div>

            <ul className="mt-8 grid gap-5 rounded-lg border border-neutral-200 p-5 sm:grid-cols-2">
              <Perk icon={FiTruck} title="Free delivery" text="On every order, no minimum" />
              <Perk icon={FiCreditCard} title="Cash on delivery" text="Or pay with UPI, cards & net banking" />
              <Perk icon={FiShield} title="100% authentic" text="Genuine, sealed products" />
              <Perk icon={FiPackage} title="Cancel anytime" text="Cancel free while the order is pending" />
            </ul>

            <section className="mt-8">
              <h2 className="text-base font-semibold text-ink">About this product</h2>
              <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-neutral-700">
                {product.description || "No description available."}
              </p>
            </section>
          </div>
        </div>

        <Reviews productId={product.id} onSummaryChange={handleSummary} />

        {related.length > 0 && (
          <section className="mt-16">
            <SectionHeader eyebrow="More like this" title="You may also like" action={{ to: categoryUrl(product.categoryName), label: "See all" }} />
            <ProductRail products={related.slice(0, 10)} />
          </section>
        )}
      </div>

      {/* Mobile sticky buy bar */}
      {available && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white p-3 sm:hidden">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={handleAddToCart} disabled={adding} className="btn btn-outline">
              {adding ? <Spinner className="h-4 w-4" /> : "Add to cart"}
            </button>
            <button type="button" onClick={handleBuyNow} className="btn btn-primary">
              Buy now · {formatPrice(product.price * quantity)}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductDetails;
