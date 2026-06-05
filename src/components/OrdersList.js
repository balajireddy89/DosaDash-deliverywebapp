"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import styles from "./OrdersList.module.css";
import { MapPin, Phone, Clock, Utensils, CheckCircle, ChevronRight, Loader, Search, RefreshCw } from "lucide-react";

const STATUS_OPTS = ["Pending", "Preparing", "Out for Delivery", "Delivered"];

export default function OrdersList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search & Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  
  // Keep track of which order IDs were recently updated to trigger CSS animation
  const [updatedOrderIds, setUpdatedOrderIds] = useState(new Set());

  // Fetch initial orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error: fetchErr } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchErr) throw fetchErr;
      setOrders(data || []);
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError("Failed to load orders. Please configure your Supabase project credentials.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key || url.includes("your-project-id") || key === "your-anon-key") {
      setError("Placeholder credentials detected. Please configure your actual Supabase URL and Anon Key in .env.local to enable database queries.");
      setLoading(false);
      return;
    }
    fetchOrders();

    // Subscribe to real-time changes
    const channel = supabase
      .channel("orders-channel")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
        },
        (payload) => {
          console.log("Real-time change received:", payload);
          const { eventType, new: newRecord, old: oldRecord } = payload;

          if (eventType === "INSERT") {
            setOrders((prev) => [newRecord, ...prev]);
            triggerFlashAnimation(newRecord.id);
          } else if (eventType === "UPDATE") {
            setOrders((prev) =>
              prev.map((order) => (order.id === newRecord.id ? newRecord : order))
            );
            triggerFlashAnimation(newRecord.id);
          } else if (eventType === "DELETE") {
            setOrders((prev) => prev.filter((order) => order.id !== oldRecord.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const triggerFlashAnimation = (id) => {
    setUpdatedOrderIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });

    // Remove animation class after 1.5s
    setTimeout(() => {
      setUpdatedOrderIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 1500);
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const { error: updateErr } = await supabase
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId);

      if (updateErr) throw updateErr;
    } catch (err) {
      console.error("Error updating order status:", err);
      alert("Failed to update status: " + err.message);
    }
  };

  // Helper to format date
  const formatOrderTime = (timestamp) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " - " + date.toLocaleDateString();
    } catch (e) {
      return "Just now";
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Pending":
        return styles.badgePending;
      case "Preparing":
        return styles.badgePreparing;
      case "Out for Delivery":
        return styles.badgeOut;
      case "Delivered":
        return styles.badgeDelivered;
      default:
        return "";
    }
  };

  // Filter and Search logic
  const filteredOrders = orders.filter((order) => {
    const matchesFilter = activeFilter === "All" || order.status === activeFilter;
    const matchesSearch =
      order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.delivery_address.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className={styles.dashboardContainer}>
      {/* Header */}
      <div className={styles.dashboardHeader}>
        <div>
          <h1 className={styles.dashboardTitle}>
            🥞 Live Orders Tracker
          </h1>
          <p className={styles.dashboardSubtitle}>
            Real-time feed showing active kitchen preparations and deliveries in Bengaluru.
          </p>
        </div>
        <div className={styles.statusIndicator}>
          <div className={styles.pulseDot} />
          <span>Supabase Live Channel Connected</span>
        </div>
      </div>

      {/* Filters & Actions */}
      <div className={styles.filtersBar}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", flexGrow: 1, minWidth: "250px" }}>
          <Search size={18} style={{ position: "absolute", left: "12px", color: "var(--text-muted)" }} />
          <input
            type="text"
            className={styles.searchBar}
            style={{ paddingLeft: "2.5rem" }}
            placeholder="Search by name, address, or order ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className={styles.statusFilterGroup}>
          {["All", ...STATUS_OPTS].map((status) => (
            <button
              key={status}
              onClick={() => setActiveFilter(status)}
              className={`${styles.filterBtn} ${activeFilter === status ? styles.filterBtnActive : ""}`}
            >
              {status}
            </button>
          ))}
        </div>

        <button
          onClick={fetchOrders}
          className={styles.filterBtn}
          style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
          aria-label="Refresh orders"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* Main List */}
      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem", padding: "4rem 0" }}>
          <Loader size={36} style={{ animation: "spin 1.5s linear infinite", color: "var(--primary)" }} />
          <p style={{ color: "var(--text-muted)" }}>Loading active orders feed...</p>
        </div>
      ) : error ? (
        <div className={styles.noOrders} style={{ border: "1px solid rgba(255, 94, 58, 0.2)" }}>
          <p style={{ color: "var(--primary)", fontWeight: "600" }}>⚠️ Connection Error</p>
          <p>{error}</p>
          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "1rem", textAlign: "left", background: "rgba(255,255,255,0.03)", padding: "1rem", borderRadius: "8px" }}>
            <p><strong>Instructions to fix:</strong></p>
            <ol style={{ marginLeft: "1.2rem", marginTop: "0.5rem" }}>
              <li>Create a `.env.local` in your project root.</li>
              <li>Add your `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.</li>
              <li>Ensure the `orders` table exists in Supabase.</li>
              <li>Restart your local server with `npm run dev`.</li>
            </ol>
          </div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className={styles.noOrders}>
          <Utensils size={40} style={{ opacity: 0.5 }} />
          <h3>No Orders Found</h3>
          <p>
            {searchTerm || activeFilter !== "All"
              ? "Try adjusting your search query or filter tags."
              : "No orders have been placed yet. Go to the home page to order!"}
          </p>
        </div>
      ) : (
        <div className={styles.ordersGrid}>
          {filteredOrders.map((order) => {
            const isJustUpdated = updatedOrderIds.has(order.id);
            return (
              <div
                key={order.id}
                className={`${styles.orderCard} ${isJustUpdated ? styles.orderCardUpdated : ""}`}
              >
                {/* Header */}
                <div className={styles.cardHeader}>
                  <div>
                    <div className={styles.orderId}>ID: #{order.id.slice(0, 8)}...</div>
                    <div className={styles.orderTime}>{formatOrderTime(order.created_at)}</div>
                  </div>
                  <span className={`${styles.statusBadge} ${getStatusBadgeClass(order.status)}`}>
                    {order.status}
                  </span>
                </div>

                {/* Customer Info */}
                <div className={styles.customerInfo}>
                  <div className={styles.customerName}>{order.customer_name}</div>
                  
                  <div className={styles.infoRow}>
                    <Phone size={14} />
                    <span>{order.phone}</span>
                  </div>
                  
                  <div className={styles.infoRow}>
                    <MapPin size={14} style={{ color: "var(--primary)" }} />
                    <span>{order.delivery_address}</span>
                  </div>
                </div>

                {/* Items */}
                <div className={styles.itemsList}>
                  {order.items &&
                    order.items.map((item, idx) => (
                      <div key={idx} className={styles.itemRow}>
                        <span>
                          {item.name} <span className={styles.itemQuantity}>x{item.quantity}</span>
                        </span>
                        <span>₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                </div>

                {/* Footer and simulator */}
                <div className={styles.cardFooter}>
                  <div className={styles.totalPrice}>₹{order.total_price}</div>
                  
                  <div className={styles.simulatorGroup}>
                    <span className={styles.simulatorLabel}>🛠️ Simulator Admin</span>
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className={styles.simulatorSelect}
                    >
                      {STATUS_OPTS.map((opt) => (
                        <option key={opt} value={opt}>
                          Set to {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style jsx global>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
