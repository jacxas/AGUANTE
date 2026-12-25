import ExploreCreatorsClient from "@/components/ExploreCreatorsClient";
import { listCreators } from "@/lib/data";
import { redactCreator } from "@/lib/privacy";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Explorar creadores — Aguante",
  description:
    "Descubrí y apoyá el talento local: músicos, ilustradores, desarrolladores y podcasters de toda Argentina. Mandales un impulso por Mercado Pago en ARS.",
};

export default async function ExplorarPage() {
  const creators = (await listCreators()).map((creator) => redactCreator(creator));

  return (
    <div className="shell py-12">
      <p className="text-sm font-semibold uppercase tracking-wider text-aguante-300">
        Comunidad de Creadores Argentinos
      </p>
      <h1 className="section-title mt-2">Descubrí y apoyá el talento local</h1>
      <p className="muted mt-3 max-w-2xl">
        Músicos, ilustradores, desarrolladores y podcasters de toda Argentina. Mandales un impulso
        directamente por Mercado Pago en ARS.
      </p>

      <div className="mt-10">
        <ExploreCreatorsClient creators={creators} />
      </div>
    </div>
  );
}
