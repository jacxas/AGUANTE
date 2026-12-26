import CreatorProfileForm from "@/components/CreatorProfileForm";

export const metadata = {
  title: "Crear mi cuenta — Aguante",
  description:
    "Creá tu perfil de creador en Aguante y empezá a recibir impulsos en pesos argentinos con comisión fija del 5%.",
};

export default function CrearPerfilPage() {
  return (
    <div className="shell py-12">
      <div className="mx-auto max-w-3xl text-center">
        <span className="pill-accent">🇦🇷 100% en Pesos Argentinos (ARS)</span>
        <h1 className="section-title mt-4">Creá tu perfil y empezá a recibir aguante</h1>
        <p className="muted mx-auto mt-3 max-w-2xl">
          En un minuto quedás listo para recibir impulsos de tu comunidad, activar metas colectivas
          y retirar tu plata directo a tu CBU, CVU o Mercado Pago. Comisión fija del 5%.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-3xl">
        <CreatorProfileForm />
      </div>
    </div>
  );
}
