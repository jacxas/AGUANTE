import Link from "next/link";
import { redirect } from "next/navigation";

import CreatorDashboardClient from "@/components/CreatorDashboardClient";
import { getSession } from "@/lib/auth";
import { getCreatorDashboard } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Mi panel — Aguante",
  description: "Balance, impulsos recibidos, metas colectivas y retiros de tu perfil de creador.",
};

export default async function DashboardPage() {
  const session = await getSession();

  if (!session?.creatorId) {
    redirect("/login?next=/dashboard");
  }

  let dashboard = null;

  try {
    dashboard = await getCreatorDashboard(session.creatorId, true);
  } catch (error) {
    console.error("GET /dashboard", error);
  }

  if (!dashboard) {
    return (
      <div className="shell py-16 text-center">
        <h1 className="section-title">Todavía no tenés un perfil de creador</h1>
        <p className="muted mx-auto mt-3 max-w-lg">
          Creá tu perfil para empezar a recibir impulsos, activar metas colectivas y retirar tus
          fondos en pesos argentinos.
        </p>
        <Link href="/crear-perfil" className="btn-primary mt-6">
          Crear mi cuenta gratis
        </Link>
      </div>
    );
  }

  return (
    <CreatorDashboardClient
      creator={dashboard.creator}
      stats={dashboard.stats}
      goals={dashboard.goals}
      donations={dashboard.donations}
      withdrawals={dashboard.withdrawals}
    />
  );
}
