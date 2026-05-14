import { useState } from "react";
import axios from "axios";

const PaymentMethod = () => {
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      // Replace this with your M-Pesa API endpoint
      const user = JSON.parse(localStorage.getItem("user"));

      const res = await axios.post(
        "/api/payment/mpesa",
        { phone, amount },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );

      setMessage("Payment initiated successfully! Check your phone for the STK push.");
      setPhone("");
      setAmount("");
    } catch (err) {
      setMessage(err.response?.data?.message || "Payment failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">Payment Method (M-Pesa)</h1>

      {message && (
        <p className="mb-4 text-sm text-gray-700">{message}</p>
      )}

      <form onSubmit={handlePayment} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Phone Number</label>
          <input
            type="text"
            placeholder="2547XXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Amount (KES)</label>
          <input
            type="number"
            placeholder="1000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
        >
          {loading ? "Processing..." : "Pay with M-Pesa"}
        </button>
      </form>
    </div>
  );
};

export default PaymentMethod;
