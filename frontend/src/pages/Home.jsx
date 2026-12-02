import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import axios from "axios";
import { Search, Star, ShoppingCart, Check, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { addToCart } from "../features/cartSlice.js";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

const CATEGORIES = ["All", "Electronics", "Fashion", "Home", "Books"];

export default function Home() {
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/products", {
          params: {
            search: debouncedSearch || undefined,
            category: category === "All" ? undefined : category,
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
            sort,
            page,
            limit: 12,
          },
        });
        setProducts(data.products || []);
        setTotalPages(data.pagination?.pages || 1);
        setTotalItems(data.pagination?.total || 0);
      } catch (err) {
        console.error("Failed to load products:", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, [debouncedSearch, category, minPrice, maxPrice, sort, page]);

  const handleAdd = (product) => {
    dispatch(
      addToCart({
        productId: product._id,
        title: product.title,
        price: product.price,
        stock: product.stock,
        brand: product.brand,
        sellerName: product.seller?.storeName || "Verified Seller",
        image: product.images?.[0]?.url || "",
      })
    );
    setAddedId(product._id);
    setTimeout(() => setAddedId(null), 900);
  };

  return (
    <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "24px" }}>
      {/* Hero Banner */}
      <section
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #2563eb 100%)",
          borderRadius: "20px",
          padding: "36px 40px",
          color: "#fff",
          marginBottom: "28px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px",
        }}
      >
        <div style={{ maxWidth: "620px" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              background: "rgba(255,255,255,0.14)",
              padding: "5px 12px",
              borderRadius: "999px",
              fontSize: "0.8rem",
              fontWeight: 600,
              marginBottom: "12px",
            }}
          >
            <Sparkles size={14} /> Multi-Vendor Curated Marketplace
          </span>
          <h1 style={{ fontSize: "2.1rem", fontWeight: 800, lineHeight: 1.2, marginBottom: "10px" }}>
            Discover top gear, everyday essentials & tech.
          </h1>
          <p style={{ color: "#cbd5e1", fontSize: "0.98rem" }}>
            Shop directly from verified independent vendors with atomic inventory protection and instant checkout.
          </p>
        </div>

        <div
          style={{
            background: "rgba(255,255,255,0.1)",
            border: "1px solid rgba(255,255,255,0.18)",
            borderRadius: "14px",
            padding: "16px 22px",
            textAlign: "right",
          }}
        >
          <div style={{ fontSize: "1.75rem", fontWeight: 800 }}>{totalItems}</div>
          <div style={{ fontSize: "0.85rem", color: "#cbd5e1" }}>Live Products Available</div>
        </div>
      </section>

      {/* Category Pills + Filter Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "14px",
          marginBottom: "24px",
        }}
      >
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                style={{
                  padding: "8px 16px",
                  borderRadius: "999px",
                  fontSize: "0.88rem",
                  fontWeight: 600,
                  background: active ? "#2563eb" : "#fff",
                  color: active ? "#fff" : "#475569",
                  border: active ? "1px solid #2563eb" : "1px solid #e2e8f0",
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative" }}>
            <Search
              size={16}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#94a3b8",
              }}
            />
            <input
              type="text"
              placeholder="Search title or brand..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{ paddingLeft: "36px", width: "230px" }}
            />
          </div>

          <input
            type="number"
            placeholder="Min ₹"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            style={{ width: "95px" }}
          />
          <input
            type="number"
            placeholder="Max ₹"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            style={{ width: "95px" }}
          />

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(265px, 1fr))",
            gap: "20px",
          }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              style={{
                height: "340px",
                borderRadius: "16px",
                background: "#e2e8f0",
                opacity: 0.55,
              }}
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "64px 20px",
            background: "#fff",
            borderRadius: "16px",
            border: "1px solid #e2e8f0",
          }}
        >
          <h3 style={{ fontSize: "1.15rem", marginBottom: "6px" }}>No matching products found</h3>
          <p style={{ color: "#64748b", fontSize: "0.92rem" }}>
            Try clearing your search filter or switching to another category.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(265px, 1fr))",
            gap: "20px",
          }}
        >
          {products.map((product) => {
            const isAdded = addedId === product._id;
            const outOfStock = product.stock < 1;

            return (
              <div
                key={product._id}
                style={{
                  background: "#fff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "16px",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  boxShadow: "0 2px 8px rgba(15,23,42,0.04)",
                }}
              >
                <div style={{ position: "relative", height: "195px", background: "#f1f5f9" }}>
                  <img
                    src={
                      product.images?.[0]?.url ||
                      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"
                    }
                    alt={product.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      top: "10px",
                      left: "10px",
                      background: "rgba(15, 23, 42, 0.78)",
                      color: "#fff",
                      fontSize: "0.74rem",
                      fontWeight: 600,
                      padding: "4px 10px",
                      borderRadius: "999px",
                    }}
                  >
                    {product.category}
                  </span>
                  {outOfStock && (
                    <span
                      style={{
                        position: "absolute",
                        top: "10px",
                        right: "10px",
                        background: "#dc2626",
                        color: "#fff",
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        padding: "4px 10px",
                        borderRadius: "999px",
                      }}
                    >
                      Sold Out
                    </span>
                  )}
                </div>

                <div
                  style={{
                    padding: "16px",
                    display: "flex",
                    flexDirection: "column",
                    flex: 1,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "0.78rem",
                      color: "#64748b",
                      marginBottom: "4px",
                    }}
                  >
                    <span>{product.seller?.storeName || product.brand || "Verified Store"}</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "3px", color: "#d97706", fontWeight: 600 }}>
                      <Star size={13} fill="#f59e0b" color="#f59e0b" />
                      {product.ratingsAverage?.toFixed(1) || "4.6"}
                    </span>
                  </div>

                  <h3
                    style={{
                      fontSize: "1rem",
                      fontWeight: 700,
                      color: "#0f172a",
                      marginBottom: "6px",
                      lineHeight: 1.35,
                    }}
                  >
                    {product.title}
                  </h3>

                  <p
                    style={{
                      fontSize: "0.83rem",
                      color: "#64748b",
                      marginBottom: "14px",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {product.description}
                  </p>

                  <div
                    style={{
                      marginTop: "auto",
                      paddingTop: "12px",
                      borderTop: "1px solid #f1f5f9",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "1.18rem", fontWeight: 800, color: "#0f172a" }}>
                        ₹{product.price.toLocaleString("en-IN")}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: outOfStock ? "#dc2626" : "#16a34a", fontWeight: 500 }}>
                        {outOfStock ? "Out of stock" : `${product.stock} in stock`}
                      </div>
                    </div>

                    <button
                      disabled={outOfStock}
                      onClick={() => handleAdd(product)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "9px 14px",
                        borderRadius: "10px",
                        fontSize: "0.85rem",
                        fontWeight: 600,
                        background: isAdded ? "#16a34a" : "#2563eb",
                        color: "#fff",
                      }}
                    >
                      {isAdded ? <Check size={16} /> : <ShoppingCart size={16} />}
                      {isAdded ? "Added" : "Add"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          style={{
            marginTop: "32px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "8px 14px",
              borderRadius: "10px",
              background: "#fff",
              border: "1px solid #e2e8f0",
              fontWeight: 600,
            }}
          >
            <ChevronLeft size={16} /> Prev
          </button>

          <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "#475569" }}>
            Page {page} of {totalPages}
          </span>

          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "8px 14px",
              borderRadius: "10px",
              background: "#fff",
              border: "1px solid #e2e8f0",
              fontWeight: 600,
            }}
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}