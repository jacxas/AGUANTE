export type GoalStatus = "active" | "completed" | "cancelled";

export type WithdrawalStatus = "pending" | "approved" | "rejected";

export type PaymentStatus = "pending" | "completed" | "refunded" | "failed";

export interface CreatorPublic {
  id: number;
  userId: number | null;
  username: string;
  displayName: string;
  email: string;
  bio: string;
  avatarUrl: string;
  bannerUrl: string;
  category: string;
  impulsePrice: number;
  impulseLabel: string;
  availableBalance: number;
  totalGrossEarned: number;
  totalFeesPaid: number;
  cbuCvu: string;
  alias: string;
  bankName: string;
  cuitCuil: string;
  accountHolder: string;
  instagram: string;
  twitter: string;
  youtube: string;
  twitch: string;
  website: string;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatorWithGoal extends CreatorPublic {
  activeGoal: GoalPublic | null;
}

export interface GoalPublic {
  id: number;
  creatorId: number;
  title: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  status: GoalStatus | string;
  createdAt: string;
  updatedAt: string;
}

export interface DonationPublic {
  id: number;
  creatorId: number;
  goalId: number | null;
  donorName: string;
  donorEmail: string;
  isAnonymous: boolean;
  impulseCount: number;
  impulseUnitPrice: number;
  grossAmount: number;
  feeRate: number;
  feeAmount: number;
  netAmount: number;
  message: string;
  creatorReply: string;
  paymentProvider: string;
  paymentStatus: PaymentStatus | string;
  mpPaymentId: string;
  createdAt: string;
}

export interface WithdrawalPublic {
  id: number;
  creatorId: number;
  amount: number;
  cbuCvu: string;
  alias: string;
  bankName: string;
  accountHolder: string;
  cuitCuil: string;
  status: WithdrawalStatus | string;
  adminNote: string;
  transferReference: string;
  createdAt: string;
  processedAt: string | null;
}

export interface DashboardStats {
  availableBalance: number;
  totalGrossEarned: number;
  totalFeesPaid: number;
  netEarned: number;
  totalImpulses: number;
  donationsCount: number;
  approvedWithdrawalsTotal: number;
  pendingWithdrawalsTotal: number;
  feeRatePercent: number;
}

export interface SessionUser {
  id: number;
  email: string;
  name: string;
  avatarUrl: string;
  provider: string;
  createdAt: string;
}

export interface CreatorDashboardPayload {
  success: true;
  creator: CreatorPublic;
  stats: DashboardStats;
  goals: GoalPublic[];
  donations: DonationPublic[];
  withdrawals: WithdrawalPublic[];
}
