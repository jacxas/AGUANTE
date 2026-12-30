import type { Metadata } from "next";
import { notFound } from "next/navigation";

import CreatorProfileClient from "@/components/CreatorProfileClient";
import { getSession } from "@/lib/auth";
import { findCreator, listCreatorDonations, listCreatorGoals } from "@/lib/data";
import { isMercadoPagoCheckoutConfigured } from "@/lib/oauth-mercado";
import { redactCreator } from "@/lib/privacy";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const creator = await findCreator(username);

  if (!creator) {
    return { title: "Perfil no encontrado — Aguante" };
  }

  return {
    title: `${creator.displayName} (@${creator.username}) — Aguante`,
    description: creator.bio,
    openGraph: {
      title: `${creator.displayName} en Aguante`,
      description: creator.bio,
      images: creator.avatarUrl ? [creator.avatarUrl] : undefined,
      type: "profile",
    },
  };
}

export default async function CreatorProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const creator = await findCreator(username);

  if (!creator) notFound();

  const session = await getSession();
  const isOwner = Number(session?.creatorId) === Number(creator.id);

  const [goals, donations] = await Promise.all([
    listCreatorGoals(creator.id),
    listCreatorDonations(creator.id, isOwner),
  ]);

  const goal = goals.find((item) => item.status === "active") ?? goals[0] ?? null;

  return (
    <CreatorProfileClient
      creator={redactCreator(creator, isOwner)}
      goal={goal}
      donations={donations}
      demoMode={!isMercadoPagoCheckoutConfigured()}
      isOwner={isOwner}
    />
  );
}
