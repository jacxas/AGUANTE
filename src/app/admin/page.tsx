import AdminGate from "@/components/AdminGate";
import AdminPanelClient from "@/components/AdminPanelClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Administración — Aguante",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <AdminGate>
      <AdminPanelClient />
    </AdminGate>
  );
}
