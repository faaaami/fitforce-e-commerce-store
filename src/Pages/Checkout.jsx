import { useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../Contexts/CartContext";
import Navbar from "../Components/Navbar";
import api from "../Services/api";
import { useState } from "react";

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { cart, clearCart } = useCart();

  const addressId = location.state?.addressId;

  const [loading, setLoading] = useState(false);

  if (!addressId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        No Address Selected
      </div>
    );
  }

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const delivery = subtotal > 2000 ? 0 : 99;

  const total = subtotal + delivery;

  const placeOrder = async () => {
    try {
      setLoading(true);

      const response = await api.post(
        "/order/checkout",
        {
          addressId
        }
      );

      const orderId =
        response.data.data.orderId;

      clearCart();

      navigate("/ordersuccess", {
        state: {
          orderId
        }
      });
    } catch (error) {
      console.error(error);
      alert("Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-10">

        <h1 className="text-2xl sm:text-3xl font-bold mb-8">
          Order Summary
        </h1>

        <div className="grid lg:grid-cols-3 gap-8">

          {/* Products */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow p-6">

            <h2 className="text-xl font-bold mb-6">
              Products
            </h2>

            <div className="space-y-5">

              {cart.map(item => (
                <div
                  key={item.id}
                  className="flex justify-between items-center border-b pb-4"
                >
                  <div className="flex gap-4">

                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-20 h-20 object-contain"
                    />

                    <div>
                      <h3 className="font-semibold">
                        {item.name}
                      </h3>

                      <p className="text-gray-500">
                        Qty: {item.quantity}
                      </p>
                    </div>
                  </div>

                  <p className="font-bold">
                    ₹{item.price * item.quantity}
                  </p>
                </div>
              ))}

            </div>
          </div>

          {/* Summary */}
          <div className="bg-white rounded-xl shadow p-6 h-fit sticky top-24">

            <h2 className="text-xl font-bold mb-6">
              Payment Summary
            </h2>

            <div className="space-y-3">

              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>

              <div className="flex justify-between">
                <span>Delivery</span>
                <span>
                  {delivery === 0
                    ? "FREE"
                    : `₹${delivery}`}
                </span>
              </div>

              <hr />

              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>₹{total}</span>
              </div>
            </div>

            <button
              onClick={placeOrder}
              disabled={loading}
              className="
                mt-6
                w-full
                bg-black
                text-yellow-400
                py-3
                rounded-lg
                font-bold
                hover:bg-yellow-400
                hover:text-black
                transition
              "
            >
              {loading
                ? "Placing Order..."
                : "Place Order"}
            </button>

          </div>

        </div>

      </div>
    </>
  );
};

export default Checkout;