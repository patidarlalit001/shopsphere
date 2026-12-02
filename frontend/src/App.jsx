import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ShoppingBag, Store, LayoutDashboard, User, LogOut, X } from "lucide-react";
import {
  fetchCurrentUser,
  loginUser,
  registerUser,
  logoutUser,
  clearAuthError,
} from "./features/authSlice.js";
import Home from "./pages/Home.jsx";
import Checkout from "./pages/Checkout.jsx";
import SellerDashboard from "./pages/SellerDashboard.jsx";

function Navbar({ onOpenAuth }) {
  const dispatch = useDispatch();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const cartCount = useSelector((state) =>
    state.cart.items.reduce((acc, item) => acc + item.quantity, 0)
  );

  const navLinkStyle = (path) => ({
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 14px",
    borderRadius: "999px",
    fontSize: "0.9rem",
    fontWeight: 600,
    background: location.pathname === path ? "#eff6ff" : "transparent",
    color: location.pathname === path ? "#2563eb" : "#334155",
  });

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        background: "rgba(255, 255, 255, 0.92)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid #e2e8f0",
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "12px 24px",
          display: "flex",
          alignItems: "center",
          gap: "16px",
        }}
      >
        <Link
          to="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontWeight: 800,
            fontSize: "1.25rem",
            color: "#0f172a",
            marginRight: "12px",
          }}
        >
          <span
            style={{
              background: "linear-gradient(135deg, #2563eb, #4f46e5)",
              color: "#fff",
              width: "34px",
              height: "34px",
              borderRadius: "10px",
              display: "grid",
              placeItems: "center",
            }}
          >
            <Store size={18} />
          </span>
          ShopSphere
        </Link>

        <Link to="/" style={navLinkStyle("/")}>
          Catalog
        </Link>

        {(user?.role === "seller" || user?.role === "admin") && (
          <Link to="/seller" style={navLinkStyle("/seller")}>
            <LayoutDashboard size={16} />
            Seller Hub
          </Link>
        )}

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "12px" }}>
          <Link
            to="/checkout"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 16px",
              borderRadius: "999px",
              background: "#0f172a",
              color: "#fff",
              fontSize: "0.9rem",
              fontWeight: 600,
            }}
          >
            <ShoppingBag size={16} />
            Cart
            <span
              style={{
                background: "#2563eb",
                color: "#fff",
                borderRadius: "999px",
                padding: "1px 8px",
                fontSize: "0.78rem",
                fontWeight: 700,
              }}
            >
              {cartCount}
            </span>
          </Link>

          {user ? (
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span
                style={{
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: "#334155",
                  background: "#f1f5f9",
                  padding: "6px 12px",
                  borderRadius: "999px",
                }}
              >
                {user.name} ({user.role})
              </span>
              <button
                onClick={() => dispatch(logoutUser())}
                title="Logout"
                style={{
                  background: "#fee2e2",
                  color: "#dc2626",
                  padding: "8px",
                  borderRadius: "999px",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 16px",
                borderRadius: "999px",
                background: "#2563eb",
                color: "#fff",
                fontWeight: 600,
                fontSize: "0.9rem",
              }}
            >
              <User size={16} />
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function AuthModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "tech@shopsphere.com",
    password: "Password@123",
    role: "customer",
    storeName: "",
  });

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const action = isRegister
      ? await dispatch(registerUser(form))
      : await dispatch(loginUser({ email: form.email, password: form.password }));
    if (!action.error) onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.55)",
        display: "grid",
        placeItems: "center",
        zIndex: 50,
        padding: "16px",
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: "16px",
          padding: "28px",
          width: "100%",
          maxWidth: "420px",
          boxShadow: "0 20px 40px rgba(0,0,0,0.18)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 700 }}>
            {isRegister ? "Create Account" : "Welcome Back"}
          </h2>
          <button
            onClick={() => {
              dispatch(clearAuthError());
              onClose();
            }}
            style={{ background: "#f1f5f9", padding: "6px", borderRadius: "999px" }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "12px" }}>
          {isRegister && (
            <input
              type="text"
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          {isRegister && (
            <>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="customer">Buyer / Customer</option>
                <option value="seller">Vendor / Seller</option>
              </select>
              {form.role === "seller" && (
                <input
                  type="text"
                  placeholder="Store Name (e.g. VoltTech)"
                  value={form.storeName}
                  onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                  required
                />
              )}
            </>
          )}

          {error && (
            <p style={{ color: "#dc2626", fontSize: "0.85rem", fontWeight: 500 }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              background: "#2563eb",
              color: "#fff",
              padding: "11px",
              borderRadius: "10px",
              fontWeight: 600,
              marginTop: "4px",
            }}
          >
            {loading ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}
          </button>
        </form>

        <p style={{ marginTop: "14px", fontSize: "0.85rem", color: "#64748b", textAlign: "center" }}>
          {isRegister ? "Already have an account?" : "New to ShopSphere?"}{" "}
          <button
            type="button"
            onClick={() => {
              dispatch(clearAuthError());
              setIsRegister(!isRegister);
            }}
            style={{ background: "none", color: "#2563eb", fontWeight: 600 }}
          >
            {isRegister ? "Sign In" : "Create Account"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Navbar onOpenAuth={() => setAuthModalOpen(true)} />
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/seller" element={<SellerDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}