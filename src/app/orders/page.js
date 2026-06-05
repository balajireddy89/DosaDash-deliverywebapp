import OrdersList from "@/components/OrdersList";

export const metadata = {
  title: "Live Orders Tracker | DosaDash",
  description: "Watch your dosa orders get prepared and delivered in real-time. Powering delivery updates via Supabase Webhooks.",
};

export default function OrdersPage() {
  return (
    <div className="container animate-fade-in">
      <OrdersList />
    </div>
  );
}
