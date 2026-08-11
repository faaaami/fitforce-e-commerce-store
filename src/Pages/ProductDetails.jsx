import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../Services/api";
import Navbar from "../Components/Navbar";
import { 
  RiStarFill, 
  RiStarHalfFill, 
  RiTruckLine, 
  RiArrowGoBackLine, 
  RiShieldCheckFill, 
  RiShoppingCartLine, 
  RiFlashlightFill,
  RiCheckLine,
  RiErrorWarningLine
} from "react-icons/ri";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProduct();
  }, []);

  const fetchProduct = async () => {
    try {
      const res = await api.get(`/product/${id}`);
      setProduct(res.data.data);
    } catch (err) {
      console.log(err);
      alert("Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async () => {
    try {
      await api.post("/cart", {
        productId: product.id,
        quantity: 1,
      });
      alert("Added to cart");
    } catch (err) {
      console.log(err);
      alert("Failed to add to cart");
    }
  };

  const buyNow = () => {
    navigate("/addresses", {
      state: {
        productId: product.id,
        quantity: 1,
      },
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-yellow-400 rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 font-medium">Loading Product...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
          <RiErrorWarningLine className="text-5xl text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800">Product Not Found</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-24">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
        
        {/* Left Column: Product Image */}
        <div className="relative">
          <div className="bg-white rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border border-gray-100/80 p-4 sm:p-10 flex items-center justify-center lg:sticky lg:top-24 h-max">
            {/* Authentic Badge Overlaid on Image */}
            <div className="absolute top-6 left-6 bg-black text-yellow-400 text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full shadow-md flex items-center gap-1.5">
              <RiShieldCheckFill className="text-lg" />
              100% Authentic
            </div>
            
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full max-w-md h-[300px] sm:h-[400px] lg:h-[500px] object-contain hover:scale-105 transition-transform duration-500 ease-out"
            />
          </div>
        </div>

        {/* Right Column: Product Details */}
        <div className="flex flex-col justify-center">
          
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight tracking-tight mb-4">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center text-yellow-400 text-xl">
              <RiStarFill />
              <RiStarFill />
              <RiStarFill />
              <RiStarFill />
              <RiStarHalfFill />
            </div>
            <span className="text-gray-500 font-medium text-sm mt-0.5">
              4.8 (124 Verified Reviews)
            </span>
          </div>

          {/* Price */}
          <div className="mb-6">
            <h2 className="text-3xl sm:text-4xl font-black text-black">
              ₹{product.price}
            </h2>
            <p className="text-sm text-gray-400 mt-1 font-medium">Inclusive of all taxes</p>
          </div>

          {/* Description */}
          <p className="text-gray-600 text-base leading-relaxed mb-8">
            {product.description}
          </p>

          {/* Stock Status Pill */}
          <div className="mb-8">
            {product.stock > 10 && (
              <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 px-4 py-2 rounded-full text-sm font-bold border border-green-200">
                <RiCheckLine className="text-lg" />
                In Stock ({product.stock} Available)
              </span>
            )}
            {product.stock > 0 && product.stock <= 10 && (
              <span className="inline-flex items-center gap-1.5 bg-orange-50 text-orange-600 px-4 py-2 rounded-full text-sm font-bold border border-orange-200 animate-pulse">
                <RiErrorWarningLine className="text-lg" />
                Only {product.stock} Left - Hurry!
              </span>
            )}
            {product.stock === 0 && (
              <span className="inline-flex items-center gap-1.5 bg-red-50 text-red-600 px-4 py-2 rounded-full text-sm font-bold border border-red-200">
                <RiErrorWarningLine className="text-lg" />
                Out of Stock
              </span>
            )}
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
            <div className="bg-white border border-gray-100 rounded-2xl p-4 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="p-3 bg-gray-50 rounded-xl text-black">
                <RiTruckLine className="text-xl" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">Free Delivery</h3>
                <p className="text-gray-500 text-xs mt-1 leading-relaxed">Arrives in 2-3 business days</p>
              </div>
            </div>

            <div className="bg-white border border-gray-100 rounded-2xl p-4 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="p-3 bg-gray-50 rounded-xl text-black">
                <RiArrowGoBackLine className="text-xl" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">7-Day Returns</h3>
                <p className="text-gray-500 text-xs mt-1 leading-relaxed">Easy returns on unopened items</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={addToCart}
              disabled={product.stock === 0}
              className={`flex-1 py-4 px-6 rounded-xl font-bold text-[15px] flex items-center justify-center gap-2 transition-all duration-300 
              ${
                product.stock === 0
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-black text-yellow-400 hover:bg-gray-900 hover:shadow-lg hover:-translate-y-1 active:translate-y-0"
              }`}
            >
              <RiShoppingCartLine className="text-lg" />
              {product.stock === 0 ? "Out Of Stock" : "Add To Cart"}
            </button>

            <button
              onClick={buyNow}
              disabled={product.stock === 0}
              className={`flex-1 py-4 px-6 rounded-xl font-bold text-[15px] flex items-center justify-center gap-2 transition-all duration-300
              ${
                product.stock === 0
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed hidden sm:flex"
                  : "bg-yellow-400 text-black hover:bg-[#FACC15] hover:shadow-lg hover:shadow-yellow-400/20 hover:-translate-y-1 active:translate-y-0"
              }`}
            >
              <RiFlashlightFill className="text-lg" />
              {product.stock === 0 ? "Unavailable" : "Buy Now"}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProductDetails;