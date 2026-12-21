import api from "./api";

// Starts Razorpay for an existing online order and verifies the payment.
// Resolves "paid" or "dismissed". Rejects if payment can't start or can't be verified
// (err.stage is "start" or "verify").
export const payOnline = async (orderId, { name, contact } = {}) => {
  let paymentData;
  try {
    const res = await api.post(`/payment/create-order/${orderId}`);
    paymentData = res.data.data;
  } catch (err) {
    err.stage = "start";
    throw err;
  }

  if (!window.Razorpay) {
    const err = new Error("Payment service didn't load. Check your connection and try again.");
    err.stage = "start";
    throw err;
  }

  return new Promise((resolve, reject) => {
    const razorpay = new window.Razorpay({
      key: paymentData.key,
      amount: paymentData.amount,
      currency: "INR",
      name: "FitForce",
      description: "Order payment",
      order_id: paymentData.razorpayOrderId,
      prefill: { name, contact },
      theme: { color: "#0a0a0a" },
      handler: async (response) => {
        try {
          await api.post("/payment/verify", {
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
          resolve("paid");
        } catch (err) {
          err.stage = "verify";
          reject(err);
        }
      },
      modal: { ondismiss: () => resolve("dismissed") },
    });
    // Razorpay keeps its window open after a failed attempt so the customer can retry;
    // closing it resolves "dismissed".
    razorpay.open();
  });
};
