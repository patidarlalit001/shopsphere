import React, { useEffect, useState } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

export default function SellerDashboard() {
  const [analytics, setAnalytics] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Electronics",
    brand: "",
    price: "",
    stock: "",
  });
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");

  const fetchDashboardData = async () => {
    try {
      const [statsRes, ordersRes] = await Promise.all([
        api.get("/orders/seller/analytics"),
        api.get("/orders/seller/orders"),
      ]);
      setAnalytics(statsRes.data.analytics || []);
      setOrders(ordersRes.data.orders || []);
    } catch (err) {
      console.error("Failed to load seller dashboard:", err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => formData.append(k, v));
    for (const file of files) {
      formData.append("images", file);
    }

    await api.post("/products", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setMessage("Product published to marketplace");
    setForm({ title: "", description: "", category: "Electronics", brand: "", price: "", stock: "" });
    setFiles([]);
    fetchDashboardData();
  };

  const handleStatusChange = async (orderId, itemId, fulfillmentStatus) => {
    await api.patch(`/orders/${orderId}/items/${itemId}/status`, { fulfillmentStatus });
    fetchDashboardData();
  };

  return (
    <div style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      <h1>Seller Fulfillment & Analytics Dashboard</h1>

      <div style={{ height: "260px", marginBottom: "32px" }}>
        <h3>Revenue by Fulfillment Stage (₹)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics}>
            <XAxis dataKey="_id" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="totalRevenue" fill="#2563eb" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <form onSubmit={handleCreateProduct} style={{ display: "grid", gap: "10px", maxWidth: "480px", marginBottom: "32px" }}>
        <h3>Add New Product</h3>
        <input
          type="text"
          placeholder="Product Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Brand"
          value={form.brand}
          onChange={(e) => setForm({ ...form, brand: e.target.value })}
        />
        <input
          type="number"
          placeholder="Price (INR)"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Stock Quantity"
          value={form.stock}
          onChange={(e) => setForm({ ...form, stock: e.target.value })}
          required
        />
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFiles(Array.from(e.target.files))}
        />
        <button type="submit">Publish Product</button>
      </form>
      {message && <p>{message}</p>}

      <h3>Incoming Order Items</h3>
      {orders.map((order) => (
        <div key={order._id} style={{ border: "1px solid #ddd", padding: "12px", marginBottom: "12px" }}>
          <p>
            <strong>Order:</strong> {order.paymentOrderId} · <strong>Payment:</strong> {order.paymentStatus}
          </p>
          {order.items.map((item) => (
            <div key={item._id} style={{ display: "flex", gap: "12px", alignItems: "center", marginTop: "6px" }}>
              <span>
                {item.title} (Qty: {item.quantity}, ₹{item.price})
              </span>
              <select
                value={item.fulfillmentStatus}
                onChange={(e) => handleStatusChange(order._id, item._id, e.target.value)}
              >
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}