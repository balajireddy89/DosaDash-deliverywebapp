import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "DosaDash | Real-Time South Indian Food Delivery",
  description: "Delicious hot dosas and South Indian street food delivered lightning-fast to your door in Bengaluru within 20-30 minutes! Track your orders in real-time.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1.0,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="navbar">
          <Link href="/" className="logo">
            ⚡🥞 <span>DosaDash</span>
          </Link>
          <nav className="nav-links">
            <Link href="/" className="nav-link">
              Menu & Order
            </Link>
            <Link href="/orders" className="nav-link">
              Live Tracker
            </Link>
            <Link href="/#order-form" className="order-btn-nav">
              Order Dosa
            </Link>
          </nav>
        </header>
        <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {children}
        </main>
        <footer className="footer">
          <p>© {new Date().getFullYear()} DosaDash Delivery Services. Operating 7:00 AM - 11:00 PM daily in Bengaluru, India.</p>
        </footer>
      </body>
    </html>
  );
}
