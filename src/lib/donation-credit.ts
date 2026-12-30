import { incrementRow, runUpdate, selectByField } from "@/db";
import { FEE_RATE_PERCENT } from "@/lib/constants";
import type { DonationPublic, GoalPublic } from "@/lib/types";

/** Descuenta la comisión y devuelve bruto / comisión / neto. */
export function computeFees(grossAmount: number) {
  const feeAmount = Math.round((grossAmount * FEE_RATE_PERCENT) / 100);
  const netAmount = grossAmount - feeAmount;
  return { grossAmount, feeAmount, netAmount, feeRate: FEE_RATE_PERCENT };
}

/**
 * Acredita una donación al creador:
 * - suma el bruto y la comisión a los totales
 * - suma el neto al balance disponible para retiro
 * - avanza la meta colectiva y la marca como completada si llegó al objetivo
 *
 * Los incrementos son atómicos: dos webhooks simultáneos no se pisan.
 */
export async function creditDonation(
  donationId: number,
  options: { paymentId?: string } = {},
) {
  const donations = await selectByField<DonationPublic>("donations", { id: donationId });
  const donation = donations[0];
  if (!donation) return null;
  if (donation.paymentStatus === "completed") return donation;

  const creatorId = Number(donation.creatorId);

  await incrementRow(
    "creators",
    {
      totalGrossEarned: Number(donation.grossAmount),
      totalFeesPaid: Number(donation.feeAmount),
      availableBalance: Number(donation.netAmount),
    },
    { id: creatorId },
  );

  if (donation.goalId) {
    const goalRows = await selectByField<GoalPublic>("goals", { id: Number(donation.goalId) });
    const goal = goalRows[0];

    if (goal) {
      await incrementRow(
        "goals",
        { currentAmount: Number(donation.grossAmount) },
        { id: Number(goal.id) },
      );

      const nextAmount = Number(goal.currentAmount) + Number(donation.grossAmount);
      if (nextAmount >= Number(goal.targetAmount)) {
        await runUpdate("goals", { status: "completed" }, { id: Number(goal.id) });
      }
    }
  }

  await runUpdate(
    "donations",
    {
      paymentStatus: "completed",
      ...(options.paymentId ? { mpPaymentId: options.paymentId } : {}),
    },
    { id: donationId },
  );

  return { ...donation, paymentStatus: "completed" };
}

/**
 * Desacredita una donación (por ejemplo, un reembolso) revirtiendo el balance.
 */
export async function revertDonation(donationId: number) {
  const donations = await selectByField<DonationPublic>("donations", { id: donationId });
  const donation = donations[0];
  if (!donation || donation.paymentStatus !== "completed") return null;

  const creatorId = Number(donation.creatorId);

  await incrementRow(
    "creators",
    {
      totalGrossEarned: -Number(donation.grossAmount),
      totalFeesPaid: -Number(donation.feeAmount),
      availableBalance: -Number(donation.netAmount),
    },
    { id: creatorId },
    { floorAtZero: true },
  );

  if (donation.goalId) {
    const goalRows = await selectByField<GoalPublic>("goals", { id: Number(donation.goalId) });
    const goal = goalRows[0];
    if (goal) {
      await incrementRow(
        "goals",
        { currentAmount: -Number(donation.grossAmount) },
        { id: Number(goal.id) },
        { floorAtZero: true },
      );

      const nextAmount = Math.max(0, Number(goal.currentAmount) - Number(donation.grossAmount));
      await runUpdate(
        "goals",
        { status: nextAmount >= Number(goal.targetAmount) ? "completed" : "active" },
        { id: Number(goal.id) },
      );
    }
  }

  await runUpdate("donations", { paymentStatus: "refunded" }, { id: donationId });

  return { ...donation, paymentStatus: "refunded" };
}
