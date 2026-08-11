import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../Services/api";
import Navbar from "../Components/Navbar";
import { useCart } from "../Contexts/CartContext";
import { 
  RiSecurePaymentLine, 
  RiWallet3Line, 
  RiBankCard2Line, 
  RiArrowRightLine,
  RiCheckFill 
} from "react-icons/ri";

const Payment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { clearCart } = useCart();

  const addressId = location.state?.addressId;
  const productId = location.state?.productId;
  const quantity = location.state?.quantity || 1;

  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");

  useEffect(() => {
    if (!addressId) {
      alert("Please select an address first");
      navigate("/addresses");
    }
  }, [addressId, navigate]);

  const placeOrder = async () => {
    if (!addressId) {
      navigate("/addresses");
      return;
    }

    try {
      setLoading(true);

      const payload = { addressId };
      if (productId) payload.productId = productId;
      if (quantity) payload.quantity = quantity;

      const orderRes = await api.post("/order/checkout", payload);

      const orderId = orderRes.data.data.orderId;

      if (paymentMethod === "COD") {
        await clearCart();
        navigate("/ordersuccess", { state: { orderId } });
        return;
      }

      const paymentRes = await api.post(`/payment/create-order/${orderId}`);
      const paymentData = paymentRes.data.data;

      if (!window.Razorpay) {
        alert("Razorpay SDK not loaded");
        return;
      }

      const options = {
        key: paymentData.key,
        amount: paymentData.amount,
        currency: "INR",
        name: "Supplement Store",
        description: "Order Payment",
        order_id: paymentData.razorpayOrderId,
        handler: async function (response) {
          try {
            await api.post("/payment/verify", {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            alert("Payment Successful 🎉");
            await clearCart();
            navigate("/ordersuccess", { state: { orderId } });
          } catch (err) {
            console.log(err);
            alert("Payment verification failed");
          }
        },
        theme: { color: "#000000" },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", (res) => alert(res.error.description));
      razorpay.open();
    } catch (err) {
      console.log(err);
      alert(err?.response?.data?.message || "Something went wrong while placing order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <Navbar />

      <div className="max-w-xl mx-auto px-6 py-12">
        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
          
          <div className="text-center mb-10">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Secure Checkout</h1>
            <p className="text-gray-500 font-medium">Select your preferred payment method</p>
          </div>

          <div className="space-y-4 mb-10">
            {/* COD Option */}
            <div
              onClick={() => setPaymentMethod("COD")}
              className={`relative cursor-pointer p-6 rounded-2xl border-2 transition-all duration-300 flex items-center gap-4 ${
                paymentMethod === "COD" ? "border-yellow-400 bg-yellow-400/5" : "border-gray-100 hover:border-gray-200"
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${paymentMethod === "COD" ? "bg-yellow-400 text-black" : "bg-gray-100 text-gray-500"}`}>
                <RiWallet3Line className="text-2xl" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900">Cash on Delivery</h3>
                <p className="text-sm text-gray-500">Pay at your doorstep</p>
              </div>
              {paymentMethod === "COD" && <RiCheckFill className="text-2xl text-yellow-500" />}
            </div>

            {/* UPI Option */}
            <div
              onClick={() => setPaymentMethod("UPI")}
              className={`relative cursor-pointer p-6 rounded-2xl border-2 transition-all duration-300 flex items-center gap-4 ${
                paymentMethod === "UPI" ? "border-yellow-400 bg-yellow-400/5" : "border-gray-100 hover:border-gray-200"
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${paymentMethod === "UPI" ? "bg-yellow-400 text-black" : "bg-gray-100 text-gray-500"}`}>
                <RiBankCard2Line className="text-2xl" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900">Online Payment</h3>
                <p className="text-sm text-gray-500">UPI, Cards, NetBanking</p>
              </div>
              {paymentMethod === "UPI" && <RiCheckFill className="text-2xl text-yellow-500" />}
            </div>
          </div>

          <button
            onClick={placeOrder}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-black text-yellow-400 py-4 rounded-xl font-bold hover:bg-gray-900 active:scale-95 transition-all shadow-lg"
          >
            {loading ? "Processing..." : "Place Order"}
            {!loading && <RiArrowRightLine className="text-lg" />}
          </button>

          <p className="text-center text-xs text-gray-400 mt-6 flex items-center justify-center gap-2 font-medium">
            <RiSecurePaymentLine className="text-base" />
            100% Secure Encrypted Payment
          </p>
        </div>
      </div>
    </div>
  );
};

export default Payment;