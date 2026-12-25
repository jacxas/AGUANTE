import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull().default(""),
  passwordHash: text("password_hash"),
  provider: text("provider").notNull().default("email"),
  avatarUrl: text("avatar_url").notNull().default(""),
  mpUserId: text("mp_user_id"),
  mlUserId: text("ml_user_id"),
  mpAccessToken: text("mp_access_token"),
  mpRefreshToken: text("mp_refresh_token"),
  mpExpiresAt: timestamp("mp_expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const creators = pgTable("creators", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  username: text("username").notNull().unique(),
  displayName: text("display_name").notNull(),
  email: text("email").notNull(),
  bio: text("bio").notNull().default(""),
  avatarUrl: text("avatar_url").notNull().default(""),
  bannerUrl: text("banner_url").notNull().default(""),
  category: text("category").notNull().default(""),
  impulsePrice: integer("impulse_price").notNull().default(1000),
  impulseLabel: text("impulse_label").notNull().default("Impulso"),
  availableBalance: integer("available_balance").notNull().default(0),
  totalGrossEarned: integer("total_gross_earned").notNull().default(0),
  totalFeesPaid: integer("total_fees_paid").notNull().default(0),
  cbuCvu: text("cbu_cvu").notNull().default(""),
  alias: text("alias").notNull().default(""),
  bankName: text("bank_name").notNull().default(""),
  cuitCuil: text("cuit_cuil").notNull().default(""),
  accountHolder: text("account_holder").notNull().default(""),
  instagram: text("instagram").notNull().default(""),
  twitter: text("twitter").notNull().default(""),
  youtube: text("youtube").notNull().default(""),
  twitch: text("twitch").notNull().default(""),
  website: text("website").notNull().default(""),
  isVerified: boolean("is_verified").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const goals = pgTable("goals", {
  id: serial("id").primaryKey(),
  creatorId: integer("creator_id")
    .notNull()
    .references(() => creators.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  targetAmount: integer("target_amount").notNull(),
  currentAmount: integer("current_amount").notNull().default(0),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const donations = pgTable("donations", {
  id: serial("id").primaryKey(),
  creatorId: integer("creator_id")
    .notNull()
    .references(() => creators.id, { onDelete: "cascade" }),
  goalId: integer("goal_id").references(() => goals.id, { onDelete: "set null" }),
  donorName: text("donor_name").notNull().default(""),
  donorEmail: text("donor_email").notNull().default(""),
  isAnonymous: boolean("is_anonymous").notNull().default(false),
  impulseCount: integer("impulse_count").notNull().default(1),
  impulseUnitPrice: integer("impulse_unit_price").notNull().default(0),
  grossAmount: integer("gross_amount").notNull().default(0),
  feeRate: integer("fee_rate").notNull().default(5),
  feeAmount: integer("fee_amount").notNull().default(0),
  netAmount: integer("net_amount").notNull().default(0),
  message: text("message").notNull().default(""),
  creatorReply: text("creator_reply").notNull().default(""),
  paymentProvider: text("payment_provider").notNull().default("Mercado Pago"),
  paymentStatus: text("payment_status").notNull().default("completed"),
  mpPaymentId: text("mp_payment_id").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const withdrawals = pgTable("withdrawals", {
  id: serial("id").primaryKey(),
  creatorId: integer("creator_id")
    .notNull()
    .references(() => creators.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  cbuCvu: text("cbu_cvu").notNull().default(""),
  alias: text("alias").notNull().default(""),
  bankName: text("bank_name").notNull().default(""),
  accountHolder: text("account_holder").notNull().default(""),
  cuitCuil: text("cuit_cuil").notNull().default(""),
  status: text("status").notNull().default("pending"),
  adminNote: text("admin_note").notNull().default(""),
  transferReference: text("transfer_reference").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  processedAt: timestamp("processed_at", { withTimezone: true }),
});

export type User = typeof users.$inferSelect;
export type Creator = typeof creators.$inferSelect;
export type Goal = typeof goals.$inferSelect;
export type Donation = typeof donations.$inferSelect;
export type Withdrawal = typeof withdrawals.$inferSelect;
