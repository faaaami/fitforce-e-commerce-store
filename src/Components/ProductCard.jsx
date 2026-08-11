import React from "react";
import { 
  RiHeartFill, 
  RiHeartLine, 
  RiShoppingCartLine, 
  RiFlashlightFill 
} from "react-icons/ri";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useCart } from "../Contexts/CartContext";
import { useWishlist } from "../Contexts/WishlistContext";

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();

  if (!product) return null;

  const liked = wishlist.some((item) => item.id === product.id);

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product);
    toast.success("Added to cart 🛒", {
      autoClose: 2000,
    });
  };

  const handleBuyNow = (e) => {
    e.stopPropagation();
    navigate("/addresses", {
      state: {
        productId: product.id,
        quantity: 1,
      },
    });
  };

  const handleWishlist = async (e) => {
    e.stopPropagation();
    try {
      const added = await toggleWishlist(product);
      if (added) {
        toast.success("Added to wishlist ❤️");
      } else {
        toast.info("Removed from wishlist");
      }
    } catch (err) {
      console.log(err);
      toast.error("Wishlist operation failed");
    }
  };

  return (
    <div
      onClick={() => navigate(`/products/${product.id}`)}
      className="
        group 
        bg-white 
        rounded-[1.25rem] 
        p-3
        border border-gray-100/80
        hover:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.08)]
        transition-all duration-300 
        cursor-pointer 
        flex flex-col h-full
      "
    >
      {/* Image Container with Inner Styling */}
      <div className="relative w-full h-[260px] bg-white rounded-xl flex items-center justify-center overflow-hidden mb-4">
        
        {/* Floating Wishlist Button */}
        <button
          onClick={handleWishlist}
          className="
            absolute top-3 right-3 z-10 
            w-9 h-9 
            flex items-center justify-center 
            rounded-full bg-white shadow-sm border border-gray-300 
            hover:scale-110 active:scale-95 
            transition-all duration-200
          "
        >
          {liked ? (
            <RiHeartFill className="text-red-500 text-[18px]" />
          ) : (
            <RiHeartLine className="text-gray-400 hover:text-black text-[18px] transition-colors" />
          )}
        </button>

        <img
          src={product.imageUrl}
          alt={product.name}
          className="
            w-[75%] h-[75%] 
            object-contain 
            group-hover:scale-110 
            transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]
          "
        />
      </div>

      {/* Product Information */}
      <div className="flex flex-col flex-grow px-1.5">
        <h3 className="font-bold text-[15px] text-gray-900 leading-tight">
          {product.name}
        </h3>
        
        <p className="text-[13px] text-gray-400 line-clamp-2 mt-1.5 leading-[1.6]">
          {product.description}
        </p>

        <div className="mt-3 mb-4">
          <span className="font-extrabold text-[20px] text-black tracking-tight">
            ₹{product.price}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-auto pt-1">
          <button
            onClick={handleAddToCart}
            className="
              flex-1 flex items-center justify-center gap-1.5 
              bg-black text-yellow-400 
              py-2.5 rounded-xl 
              font-bold text-[13px] tracking-wide uppercase
              hover:bg-gray-900 active:scale-95 
              transition-all duration-200 
            "
          >
            <RiShoppingCartLine className="text-[16px] mb-0.5" />
            Add
          </button>

          <button
            onClick={handleBuyNow}
            className="
              flex-1 flex items-center justify-center gap-1.5 
              bg-yellow-400 text-black 
              py-2.5 rounded-xl 
              font-bold text-[13px] tracking-wide uppercase
              hover:bg-[#FACC15] active:scale-95 
              transition-all duration-200 
            "
          >
            <RiFlashlightFill className="text-[16px] mb-0.5" />
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;