import { isDatabaseConfigured, selectByField, selectRows } from "@/db";
import { FEE_RATE_PERCENT } from "@/lib/constants";
import { redactCreator, redactDonation, redactWithdrawal } from "@/lib/privacy";
import type {
  CreatorPublic,
  CreatorWithGoal,
  DashboardStats,
  DonationPublic,
  GoalPublic,
  WithdrawalPublic,
} from "@/lib/types";

/**
 * Acceso a datos de solo lectura para las páginas (server components).
 * Todas las funciones son tolerantes a fallos: si la base no está disponible
 * devuelven listas vacías en lugar de romper el render.
 */

/** Lista pública de creadores con su meta colectiva activa. */
export async function listCreators(): Promise<CreatorWithGoal[]> {
  if (!isDatabaseConfigured()) return [];

  try {
    const creators = await selectRows<CreatorPublic>(
      (client) => client`select * from creators order by id asc`,
    );
    const goals = await selectRows<GoalPublic>(
      (client) => client`select * from goals order by id asc`,
    );

    return creators.map((creator) => {
      const activeGoal =
        goals.find((goal) => goal.creatorId === creator.id && goal.status === "active") ??
        goals.find((goal) => goal.creatorId === creator.id) ??
        null;
      return { ...creator, activeGoal };
    });
  } catch (error) {
    console.error("listCreators", error);
    return [];
  }
}

/** Lista de metas colectivas. */
export async function listGoals(): Promise<GoalPublic[]> {
  if (!isDatabaseConfigured()) return [];

  try {
    return await selectRows<GoalPublic>(
      (client) => client`select * from goals order by id asc`,
    );
  } catch (error) {
    console.error("listGoals", error);
    return [];
  }
}

/** Creador por nombre de usuario (con datos privados incluidos). */
export async function findCreator(username: string): Promise<CreatorPublic | null> {
  if (!isDatabaseConfigured()) return null;

  try {
    const creators = await selectByField<CreatorPublic>("creators", { username });
    return creators[0] ?? null;
  } catch (error) {
    console.error("findCreator", error);
    return null;
  }
}

/** Metas colectivas de un creador. */
export async function listCreatorGoals(creatorId: number): Promise<GoalPublic[]> {
  if (!isDatabaseConfigured()) return [];

  try {
    return await selectByField<GoalPublic>(
      "goals",
      { creatorId },
      { orderBy: { field: "id", direction: "desc" } },
    );
  } catch (error) {
    console.error("listCreatorGoals", error);
    return [];
  }
}

/** Donaciones de un creador (con el email del donante redactado). */
export async function listCreatorDonations(
  creatorId: number,
  reveal = false,
): Promise<DonationPublic[]> {
  if (!isDatabaseConfigured()) return [];

  try {
    const donations = await selectByField<DonationPublic>(
      "donations",
      { creatorId },
      { orderBy: { field: "createdAt", direction: "desc" } },
    );
    return donations.map((donation) => redactDonation(donation, reveal));
  } catch (error) {
    console.error("listCreatorDonations", error);
    return [];
  }
}

/** Retiros de un creador. */
export async function listCreatorWithdrawals(
  creatorId: number,
  reveal = false,
): Promise<WithdrawalPublic[]> {
  if (!isDatabaseConfigured()) return [];

  try {
    const withdrawals = await selectByField<WithdrawalPublic>(
      "withdrawals",
      { creatorId },
      { orderBy: { field: "id", direction: "desc" } },
    );
    return withdrawals.map((withdrawal) => redactWithdrawal(withdrawal, reveal));
  } catch (error) {
    console.error("listCreatorWithdrawals", error);
    return [];
  }
}

export { redactCreator };

/**
 * Panel completo de un creador: perfil, estadísticas, metas, donaciones y
 * retiros. `reveal` mantiene los datos privados (emails de donantes y datos
 * bancarios) — se usa sólo para el propio creador o la administración.
 */
export async function getCreatorDashboard(
  creatorId: number,
  reveal = false,
): Promise<{
  creator: CreatorPublic;
  stats: DashboardStats;
  goals: GoalPublic[];
  donations: DonationPublic[];
  withdrawals: WithdrawalPublic[];
}> {
  const creators = await selectByField<CreatorPublic>("creators", { id: creatorId });
  const creator = creators[0];

  if (!creator) {
    throw new Error("No encontramos ese perfil");
  }

  const [goals, donations, withdrawals] = await Promise.all([
    listCreatorGoals(creator.id),
    listCreatorDonations(creator.id, reveal),
    listCreatorWithdrawals(creator.id),
  ]);

  const totalImpulses = donations.reduce(
    (acc, donation) => acc + Number(donation.impulseCount),
    0,
  );
  const approvedWithdrawalsTotal = withdrawals
    .filter((withdrawal) => withdrawal.status === "approved")
    .reduce((acc, withdrawal) => acc + Number(withdrawal.amount), 0);
  const pendingWithdrawalsTotal = withdrawals
    .filter((withdrawal) => withdrawal.status === "pending")
    .reduce((acc, withdrawal) => acc + Number(withdrawal.amount), 0);

  const stats: DashboardStats = {
    availableBalance: Number(creator.availableBalance),
    totalGrossEarned: Number(creator.totalGrossEarned),
    totalFeesPaid: Number(creator.totalFeesPaid),
    netEarned: Number(creator.totalGrossEarned) - Number(creator.totalFeesPaid),
    totalImpulses,
    donationsCount: donations.length,
    approvedWithdrawalsTotal,
    pendingWithdrawalsTotal,
    feeRatePercent: FEE_RATE_PERCENT,
  };

  return {
    creator: redactCreator(creator, reveal),
    stats,
    goals,
    donations,
    withdrawals,
  };
}
