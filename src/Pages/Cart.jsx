import { useCart } from "../Contexts/CartContext";
import { useNavigate } from "react-router-dom";
import Navbar from "../Components/Navbar";
import { 
  RiShoppingCartLine, 
  RiDeleteBinLine, 
  RiAddLine, 
  RiSubtractLine,
  RiSecurePaymentLine,
  RiArrowRightLine
} from "react-icons/ri";

const Cart = () => {
  const navigate = useNavigate();

  const {
    cart,
    loading,
    increaseQty,
    decreaseQty,
    removeFromCart,
  } = useCart();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <Navbar />
        <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)]">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-yellow-400 rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500 font-medium">Loading your cart...</p>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <Navbar />
        <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)] px-6">
          <div className="bg-white p-12 rounded-[2rem] shadow-sm border border-gray-100 text-center max-w-lg w-full">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <RiShoppingCartLine className="text-5xl text-gray-300" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-8">Looks like you haven't added any supplements to your cart yet.</p>
            <button
              onClick={() => navigate("/products")}
              className="w-full bg-black text-yellow-400 font-bold py-4 rounded-xl hover:bg-gray-900 active:scale-95 transition-all shadow-md"
            >
              Start Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-24">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-10">
        
        <div className="flex items-center gap-3 mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            Shopping Cart
          </h1>
          <span className="bg-gray-200 text-gray-600 px-3 py-1 rounded-full text-sm font-bold">
            {cart.length} {cart.length === 1 ? 'Item' : 'Items'}
          </span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          
          {/* Left Column: Cart Items */}
          <div className="flex-1">
            <div className="bg-white rounded-[1.5rem] shadow-sm border border-gray-100 overflow-hidden">
              {cart.map((item, index) => (
                <div
                  key={item.id}
                  className={`flex flex-col sm:flex-row items-center gap-6 p-6 transition-colors hover:bg-gray-50/50 ${
                    index !== cart.length - 1 ? "border-b border-gray-100" : ""
                  }`}
                >
                  {/* Image */}
                  <div className="w-28 h-28 bg-[#F8FAFC] rounded-xl p-2 flex-shrink-0 border border-gray-50">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 w-full text-center sm:text-left">
                    <h3 className="font-bold text-lg text-gray-900 leading-tight mb-1 line-clamp-2">
                      {item.name}
                    </h3>
                    <p className="text-gray-400 text-sm font-medium mb-3">
                      ₹{item.price} each
                    </p>
                    <h4 className="font-black text-xl text-black">
                      ₹{item.price * item.quantity}
                    </h4>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                    
                    {/* Quantity Pill */}
                    <div className="flex items-center bg-white border border-gray-200 rounded-lg shadow-sm h-10 overflow-hidden">
                      <button
                        onClick={() => decreaseQty(item.id, item.quantity)}
                        className="w-10 h-full flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-black transition-colors active:bg-gray-100"
                      >
                        <RiSubtractLine />
                      </button>
                      
                      <span className="w-10 h-full flex items-center justify-center font-bold text-gray-900 border-x border-gray-100 text-sm">
                        {item.quantity}
                      </span>
                      
                      <button
                        onClick={() => increaseQty(item.id, item.quantity)}
                        className="w-10 h-full flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-black transition-colors active:bg-gray-100"
                      >
                        <RiAddLine />
                      </button>
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="w-10 h-10 flex items-center justify-center rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      title="Remove Item"
                    >
                      <RiDeleteBinLine className="text-lg" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Order Summary (Sticky) */}
          <div className="w-full lg:w-[380px] flex-shrink-0">
            <div className="bg-white rounded-[1.5rem] shadow-[0_12px_40px_-12px_rgba(0,0,0,0.08)] border border-gray-100 p-8 sticky top-28">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6 pb-6 border-b border-gray-100">
                <div className="flex justify-between text-gray-600">
                  <span className="font-medium">Subtotal</span>
                  <span className="font-bold text-gray-900">₹{totalPrice}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span className="font-medium">Shipping</span>
                  <span className="font-bold text-green-600">Free</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span className="font-medium">Taxes</span>
                  <span className="font-bold text-gray-900">Calculated at checkout</span>
                </div>
              </div>

              <div className="flex justify-between items-end mb-8">
                <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Total</span>
                <span className="text-3xl font-black text-black">₹{totalPrice}</span>
              </div>

              <button
                onClick={() => navigate("/addresses")}
                className="w-full flex items-center justify-center gap-2 bg-black text-yellow-400 py-4 rounded-xl font-bold text-[15px] hover:bg-gray-900 active:scale-95 transition-all shadow-md group"
              >
                Proceed to Checkout
                <RiArrowRightLine className="text-lg group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="mt-6 flex items-center justify-center gap-2 text-gray-400 text-sm font-medium">
                <RiSecurePaymentLine className="text-lg" />
                Secure Checkout Guarantee
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Cart;