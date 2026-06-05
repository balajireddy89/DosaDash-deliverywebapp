import OrderForm from "@/components/OrderForm";
import ChatbotWidget from "@/components/ChatbotWidget";
import { Zap, Clock, ShieldCheck, Heart } from "lucide-react";

export default function Home() {
  return (
    <div className="container animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "4rem", paddingBottom: "6rem" }}>
      {/* Hero Section */}
      <section style={{ 
        display: "flex", 
        flexDirection: "column", 
        alignItems: "center", 
        textAlign: "center",
        padding: "4rem 1rem 2rem 1rem",
        gap: "1.5rem",
        position: "relative"
      }}>
        {/* Glow backdrop */}
        <div style={{
          position: "absolute",
          top: "-50px",
          width: "300px",
          height: "300px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255, 94, 58, 0.15) 0%, rgba(157, 78, 221, 0) 70%)",
          filter: "blur(40px)",
          zIndex: -1
        }} />

        <div style={{
          background: "rgba(255, 94, 58, 0.1)",
          color: "var(--primary)",
          border: "1px solid rgba(255, 94, 58, 0.2)",
          padding: "0.4rem 1rem",
          borderRadius: "50px",
          fontSize: "0.85rem",
          fontWeight: "600",
          letterSpacing: "0.05em",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem"
        }}>
          <Zap size={14} /> BENGALURU'S FINEST SOUTH INDIAN DELIVERY
        </div>

        <h1 style={{
          fontSize: "clamp(2.5rem, 6vw, 4rem)",
          fontWeight: "800",
          lineHeight: "1.1",
          background: "linear-gradient(135deg, #fff 30%, #b3b9c9 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          maxWidth: "800px"
        }}>
          Craving Hot, Crispy <span style={{ color: "var(--primary)", background: "none", WebkitTextFillColor: "initial" }}>Dosas</span>?
        </h1>

        <p style={{
          fontSize: "clamp(1rem, 2vw, 1.25rem)",
          color: "var(--text-muted)",
          maxWidth: "600px",
          lineHeight: "1.6",
          fontWeight: "400"
        }}>
          Fresh, premium South Indian delicacies delivered straight to your door in 20-30 minutes. Wood-fired flavor, pure ghee, and local taste.
        </p>

        {/* Feature badges */}
        <div style={{
          display: "flex",
          gap: "1.5rem",
          flexWrap: "wrap",
          justifyContent: "center",
          marginTop: "1.5rem"
        }}>
          <div className="glass-panel" style={{ padding: "0.75rem 1.25rem", display: "flex", alignItems: "center", gap: "0.5rem", borderRadius: "50px", fontSize: "0.9rem" }}>
            <Clock size={16} style={{ color: "var(--primary)" }} />
            <span>20-30 Mins Delivery</span>
          </div>
          <div className="glass-panel" style={{ padding: "0.75rem 1.25rem", display: "flex", alignItems: "center", gap: "0.5rem", borderRadius: "50px", fontSize: "0.9rem" }}>
            <ShieldCheck size={16} style={{ color: "var(--accent)" }} />
            <span>100% Hygenic Kitchen</span>
          </div>
          <div className="glass-panel" style={{ padding: "0.75rem 1.25rem", display: "flex", alignItems: "center", gap: "0.5rem", borderRadius: "50px", fontSize: "0.9rem" }}>
            <Heart size={16} style={{ color: "var(--secondary)" }} />
            <span>Made with Pure Ghee</span>
          </div>
        </div>
      </section>

      {/* Interactive Order Form Section */}
      <section style={{ position: "relative" }}>
        <OrderForm />
      </section>

      {/* Floating Chatbot Widget */}
      <ChatbotWidget />
    </div>
  );
}
