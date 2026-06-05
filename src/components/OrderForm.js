"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import styles from "./OrderForm.module.css";
import { ShoppingBag, Check, Plus, Minus, ArrowRight, Loader } from "lucide-react";

const MENU_ITEMS = [
  { id: "masala-dosa", name: "Masala Dosa", price: 80, emoji: "🥞", description: "Crispy rice crepe filled with spiced potato mash, served with fresh coconut chutney & piping hot sambar." },
  { id: "mysore-masala", name: "Mysore Masala Dosa", price: 95, emoji: "🌶️", description: "Spiced Mysore red chutney spread inside a crispy golden crepe filled with spiced potato mash." },
  { id: "ghee-roast", name: "Ghee Roast Dosa", price: 90, emoji: "🧈", description: "Paper-thin, ultra-crispy golden dosa roasted with pure clarified butter (ghee) to rich perfection." },
  { id: "idli-vada", name: "Idli-Vada Combo", price: 70, emoji: "⚪", description: "Two fluffy steamed rice cakes & one crunchy lentil donut served with coconut chutney & sambar." },
  { id: "filter-coffee", name: "Filter Coffee", price: 30, emoji: "☕", description: "Authentic, strong chicory-blended South Indian milk coffee frothed to rich perfection." },
];

const DELIVERY_FEE = 20;

export default function OrderForm() {
  const [quantities, setQuantities] = useState(
    MENU_ITEMS.reduce((acc, item) => ({ ...acc, [item.id]: 0 }), {})
  );
  
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [isPlaceholderConfig, setIsPlaceholderConfig] = useState(false);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key || url.includes("your-project-id") || key === "your-anon-key") {
      setIsPlaceholderConfig(true);
    }
  }, []);

  const updateQuantity = (id, delta) => {
    setQuantities((prev) => {
      const val = prev[id] + delta;
      return {
        ...prev,
        [id]: val < 0 ? 0 : val,
      };
    });
  };

  const selectedItems = MENU_ITEMS.filter((item) => quantities[item.id] > 0).map((item) => ({
    id: item.id,
    name: item.name,
    price: item.price,
    quantity: quantities[item.id],
  }));

  const subtotal = selectedItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const total = subtotal > 0 ? subtotal + DELIVERY_FEE : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (selectedItems.length === 0) {
      setError("Please add at least one item to your order.");
      return;
    }
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }
    if (!address.trim()) {
      setError("Please enter your delivery address.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error: insertError } = await supabase
        .from("orders")
        .insert([
          {
            customer_name: name,
            phone: phone,
            delivery_address: address,
            items: selectedItems,
            total_price: total,
            status: "Pending",
          },
        ])
        .select();

      if (insertError) {
        throw insertError;
      }

      setPlacedOrder(data[0]);
      // Reset form
      setName("");
      setPhone("");
      setAddress("");
      setQuantities(MENU_ITEMS.reduce((acc, item) => ({ ...acc, [item.id]: 0 }), {}));
    } catch (err) {
      console.error("Error submitting order:", err);
      let errMsg = err.message || "Failed to place order. Please check your Supabase connection and try again.";
      if (errMsg === "Failed to fetch") {
        errMsg = "Could not connect to the database. Please verify your Supabase URL/Key credentials in .env.local and check your internet connection.";
      }
      setError(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className={styles.successCard}>
        <div className={styles.successIcon}>
          <Check size={40} />
        </div>
        <h2 className={styles.successTitle}>Order Confirmed!</h2>
        <p className={styles.successText}>
          Thank you, <strong>{placedOrder.customer_name}</strong>! Your order has been successfully sent to DosaDash kitchen.
        </p>
        
        <div className={styles.summarySection} style={{ width: "100%", textAlign: "left" }}>
          <div className={styles.summaryRow}>
            <span>Order ID:</span>
            <span style={{ fontSize: "0.8rem", color: "var(--primary)" }}>{placedOrder.id}</span>
          </div>
          <div className={styles.summaryRow}>
            <span>Total Amount Paid:</span>
            <strong>₹{placedOrder.total_price}</strong>
          </div>
          <div className={styles.summaryRow}>
            <span>Address:</span>
            <span>{placedOrder.delivery_address}</span>
          </div>
        </div>

        <p className={styles.successText}>
          Estimated delivery time: <strong>20-30 minutes</strong>. Track your order status live!
        </p>

        <div className={styles.successActions}>
          <Link href="/orders" className={styles.btnPrimary}>
            Track Live Order <ArrowRight size={16} />
          </Link>
          <button onClick={() => setPlacedOrder(null)} className={styles.btnSecondary}>
            Order Something Else
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.formContainer} id="order-form">
      {/* Configuration warning banner */}
      {isPlaceholderConfig && (
        <div className={styles.warningBanner}>
          <strong>⚠️ Database Connection Required</strong>
          <p>
            The application is currently configured with placeholder Supabase credentials in your <code>.env.local</code> file. 
            To insert orders successfully, please replace them with your actual Supabase Project URL and Anon API Key, and run the SQL table setup script!
          </p>
        </div>
      )}

      {/* Menu Selection */}
      <div className={styles.menuSection}>
        <h2 className={styles.sectionTitle}>Fresh Dosa Menu</h2>
        <div className={styles.menuGrid}>
          {MENU_ITEMS.map((item) => (
            <div key={item.id} className={styles.menuCard}>
              <div className={styles.menuHeader}>
                <div className={styles.itemIcon}>{item.emoji}</div>
                <div className={styles.itemPrice}>₹{item.price}</div>
              </div>
              <div className={styles.itemDetails}>
                <h3 className={styles.itemName}>{item.name}</h3>
                <p className={styles.itemDescription}>{item.description}</p>
              </div>
              <div className={styles.counterContainer}>
                <span className={styles.inputLabel}>Select Quantity:</span>
                <div className={styles.counterControls}>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, -1)}
                    disabled={quantities[item.id] === 0}
                    className={styles.counterBtn}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={14} />
                  </button>
                  <span className={styles.quantityDisplay}>{quantities[item.id]}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, 1)}
                    className={styles.counterBtn}
                    aria-label="Increase quantity"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Checkout Form */}
      <form onSubmit={handleSubmit} className={styles.checkoutSection}>
        <div className={styles.checkoutCard}>
          <h2 className={styles.cardTitle}>Delivery Details</h2>
          
          {error && (
            <div style={{ color: "var(--primary)", fontSize: "0.9rem", background: "rgba(255, 94, 58, 0.1)", padding: "0.75rem", borderRadius: "8px", border: "1px solid rgba(255, 94, 58, 0.2)" }}>
              ⚠️ {error}
            </div>
          )}

          <div className={styles.inputGroup}>
            <label htmlFor="customerName" className={styles.inputLabel}>Your Name</label>
            <input
              type="text"
              id="customerName"
              className={styles.textInput}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter full name"
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="phone" className={styles.inputLabel}>Phone Number</label>
            <input
              type="tel"
              id="phone"
              className={styles.textInput}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +91 98765 43210"
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="address" className={styles.inputLabel}>Delivery Address</label>
            <textarea
              id="address"
              className={styles.textAreaInput}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter complete delivery address in Bengaluru"
              required
            />
          </div>

          {/* Order Summary */}
          <div className={styles.summarySection}>
            <h3 style={{ fontSize: "1rem", color: "var(--text-main)", marginBottom: "0.5rem" }}>Order Summary</h3>
            {selectedItems.length === 0 ? (
              <div className={styles.emptyState}>
                <ShoppingBag size={24} style={{ opacity: 0.5, marginBottom: "0.5rem" }} />
                <p>Your bag is empty. Select dosas from the menu!</p>
              </div>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", maxHeight: "150px", overflowY: "auto", paddingRight: "0.25rem" }}>
                  {selectedItems.map((item) => (
                    <div key={item.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                      <span>
                        {item.name} <span style={{ color: "var(--primary)" }}>x{item.quantity}</span>
                      </span>
                      <span>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
                
                <div style={{ borderTop: "1px solid rgba(255, 255, 255, 0.05)", margin: "0.4rem 0" }} />
                
                <div className={styles.summaryRow}>
                  <span>Subtotal:</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Delivery Fee:</span>
                  <span>₹{DELIVERY_FEE}</span>
                </div>
                <div className={styles.summaryTotal}>
                  <span>Grand Total:</span>
                  <span>₹{total}</span>
                </div>
              </>
            )}
          </div>

          <button
            type="submit"
            className={styles.checkoutBtn}
            disabled={isSubmitting || selectedItems.length === 0}
          >
            {isSubmitting ? (
              <>
                <Loader size={18} style={{ animation: "spin 1s linear infinite" }} /> Placing Order...
              </>
            ) : (
              <>
                Confirm Delivery (₹{total})
              </>
            )}
          </button>
        </div>
      </form>
      
      <style jsx global>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
