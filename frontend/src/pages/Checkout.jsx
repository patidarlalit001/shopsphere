import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import axios from "axios";
import { Trash2, Plus, Minus, ShieldCheck, ArrowLeft, ShoppingBag } from "lucide-react";
import { clearCart, removeFromCart, updateQuantity } from "../features/cartSlice.js";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function Checkout() {
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);
  const user = useSelector((state) => state.auth.user);

  const [shippingAddress, setShippingAddress] = useState({
    street: "",
    city: "",
    state: "",
    postalCode: "",
  });
  const [statusMessage, setStatusMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = subtotal > 999 || subtotal === 0 ? 0 : 99;
  const grandTotal = subtotal + shippingFee;

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!cartItems.length) return;

    if (!user) {
      setIsError(true);
      setStatusMessage("Please sign in using the top-right Sign In button before placing an order.");
      return;
    }

    setSubmitting(true);
    setStatusMessage("");
    setIsError(false);

    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        setIsError(true);
        setStatusMessage("Failed to load Razorpay checkout SDK.");
        setSubmitting(false);
        return;
      }

      const { data } = await api.post("/orders/checkout", {
        cartItems,
        shippingAddress,
      });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.rzpOrder.amount,
        currency: data.rzpOrder.currency,
        name: "ShopSphere",
        description: "Multi-Vendor Marketplace Order",
        order_id: data.rzpOrder.id,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },
        handler: function () {
          dispatch(clearCart());
          setIsError(false);
          setStatusMessage(
            "Payment authorized! Webhook confirmation will atomically update inventory and order status."
          );
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setIsError(true);
      setStatusMessage(err.response?.data?.message || "Checkout failed. Verify backend and Razorpay keys.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "28px 24px" }}>
      <div style={{ marginBottom: "22px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Your Shopping Cart</h1>
          <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
            {cartItems.length} {cartItems.length === 1 ? "item" : "items"} ready for checkout
          </p>
        </div>

        <Link
          to="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            color: "#2563eb",
            fontWeight: 600,
            fontSize: "0.9rem",
          }}
        >
          <ArrowLeft size={16} /> Continue Shopping
        </Link>
      </div>

      {cartItems.length === 0 ? (
        <div
          style={{
            background: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: "18px",
            padding: "64px 24px",
            textAlign: "center",
          }}
        >
          <ShoppingBag size={44} color="#94a3b8" style={{ marginBottom: "12px" }} />
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "6px" }}>Your cart is empty</h2>
          <p style={{ color: "#64748b", marginBottom: "20px" }}>
            Explore our 50-item catalog and add products to start your order.
          </p>
          <Link
            to="/"
            style={{
              display: "inline-block",
              background: "#2563eb",
              color: "#fff",
              padding: "10px 20px",
              borderRadius: "10px",
              fontWeight: 600,
            }}
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: "24px",
            alignItems: "start",
          }}
        >
          {/* Left Column: Cart Items */}
          <div style={{ display: "grid", gap: "14px" }}>
            {cartItems.map((item) => (
              <div
                key={item.productId}
                style={{
                  background: "#fff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "14px",
                  padding: "16px",
                  display: "flex",
                  gap: "16px",
                  alignItems: "center",
                }}
              >
                <img
                  src={
                    item.image ||
                    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300"
                  }
                  alt={item.title}
                  style={{
                    width: "84px",
                    height: "84px",
                    borderRadius: "10px",
                    objectFit: "cover",
                    background: "#f1f5f9",
                  }}
                />

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                    {item.sellerName || "Verified Vendor"}
                  </div>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "4px" }}>
                    {item.title}
                  </h3>
                  <div style={{ fontWeight: 700, color: "#0f172a" }}>
                    ₹{item.price.toLocaleString("en-IN")}
                  </div>
                </div>

                {/* Quantity Stepper */}
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    border: "1px solid #e2e8f0",
                    borderRadius: "10px",
                    overflow: "hidden",
                  }}
                >
                  <button
                    onClick={() =>
                      dispatch(
                        updateQuantity({ productId: item.productId, quantity: item.quantity - 1 })
                      )
                    }
                    disabled={item.quantity <= 1}
                    style={{ padding: "6px 10px", background: "#f8fafc" }}
                  >
                    <Minus size={14} />
                  </button>
                  <span style={{ padding: "0 12px", fontWeight: 700, fontSize: "0.9rem" }}>
                    {item.quantity}
                  </span>
                  <button
                    onClick={() =>
                      dispatch(
                        updateQuantity({ productId: item.productId, quantity: item.quantity + 1 })
                      )
                    }
                    disabled={item.quantity >= item.stock}
                    style={{ padding: "6px 10px", background: "#f8fafc" }}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <button
                  onClick={() => dispatch(removeFromCart(item.productId))}
                  title="Remove item"
                  style={{
                    background: "#fee2e2",
                    color: "#dc2626",
                    padding: "8px",
                    borderRadius: "10px",
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          {/* Right Column: Order Summary & Shipping */}
          <div
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              padding: "24px",
              boxShadow: "0 4px 16px rgba(15,23,42,0.05)",
            }}
          >
            <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "16px" }}>
              Order Summary
            </h2>

            <div style={{ display: "grid", gap: "10px", fontSize: "0.92rem", marginBottom: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", color: "#475569" }}>
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", color: "#475569" }}>
                <span>Shipping</span>
                <span style={{ color: shippingFee === 0 ? "#16a34a" : "inherit", fontWeight: 600 }}>
                  {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
                </span>
              </div>
              <div
                style={{
                  borderTop: "1px solid #e2e8f0",
                  paddingTop: "12px",
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "1.15rem",
                  fontWeight: 800,
                }}
              >
                <span>Total Payable</span>
                <span>₹{grandTotal.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <form onSubmit={handleCheckout} style={{ display: "grid", gap: "10px" }}>
              <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#334155", marginTop: "4px" }}>
                Delivery Address
              </div>
              <input
                type="text"
                placeholder="Street / House No. / Landmark"
                value={shippingAddress.street}
                onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                required
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <input
                  type="text"
                  placeholder="City"
                  value={shippingAddress.city}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="State"
                  value={shippingAddress.state}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                  required
                />
              </div>
              <input
                type="text"
                placeholder="Postal / PIN Code"
                value={shippingAddress.postalCode}
                onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                required
              />

              <button
                type="submit"
                disabled={submitting}
                style={{
                  marginTop: "8px",
                  background: "#2563eb",
                  color: "#fff",
                  padding: "12px",
                  borderRadius: "10px",
                  fontWeight: 700,
                  fontSize: "0.95rem",
                }}
              >
                {submitting ? "Initializing Payment..." : `Proceed to Pay ₹${grandTotal.toLocaleString("en-IN")}`}
              </button>
            </form>

            <div
              style={{
                marginTop: "14px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "0.8rem",
                color: "#64748b",
              }}
            >
              <ShieldCheck size={16} color="#16a34a" />
              <span>Protected by HMAC webhook verification & atomic stock locking</span>
            </div>
          </div>
        </div>
      )}

      {statusMessage && (
        <div
          style={{
            marginTop: "18px",
            padding: "12px 16px",
            borderRadius: "10px",
            background: isError ? "#fee2e2" : "#dcfce7",
            color: isError ? "#b91c1c" : "#15803d",
            fontWeight: 600,
            fontSize: "0.9rem",
          }}
        >
          {statusMessage}
        </div>
      )}
    </div>
  );
}