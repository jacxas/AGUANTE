import PostDonacionClient from "@/components/PostDonacionClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tu impulso — Aguante",
  robots: { index: false, follow: false },
};

/** Punto de retorno del checkout de Mercado Pago: confirma el pago del impulso. */
export default async function PostDonacionPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; estado?: string }>;
}) {
  const { ref, estado } = await searchParams;
  const donationId = ref && /^\d+$/.test(ref) ? Number(ref) : null;

  return (
    <div className="shell py-16">
      <div className="mx-auto max-w-lg">
        <PostDonacionClient donationId={donationId} estado={estado ?? null} />
      </div>
    </div>
  );
}
