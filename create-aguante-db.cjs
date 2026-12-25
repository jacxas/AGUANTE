/**
 * Crea el esquema de Aguante en Postgres (idempotente).
 *
 *   DATABASE_URL=postgres://... node create-aguante-db.cjs
 *
 * El esquema replica `src/db/schema.ts`. Si la base ya existe (por ejemplo la
 * de producción) el script no modifica nada: sólo crea lo que falta.
 */

const postgres = require("postgres");

const TABLES = [
  `create table if not exists "users" (
    "id" serial primary key,
    "email" text not null unique,
    "name" text not null default '',
    "password_hash" text,
    "provider" text not null default 'email',
    "avatar_url" text not null default '',
    "mp_user_id" text,
    "ml_user_id" text,
    "mp_access_token" text,
    "mp_refresh_token" text,
    "mp_expires_at" timestamptz,
    "created_at" timestamptz not null default now(),
    "updated_at" timestamptz not null default now()
  )`,
  `create table if not exists "sessions" (
    "id" text primary key,
    "user_id" integer not null references "users"("id") on delete cascade,
    "expires_at" timestamptz not null,
    "created_at" timestamptz not null default now()
  )`,
  `create table if not exists "creators" (
    "id" serial primary key,
    "user_id" integer references "users"("id") on delete set null,
    "username" text not null unique,
    "display_name" text not null,
    "email" text not null,
    "bio" text not null default '',
    "avatar_url" text not null default '',
    "banner_url" text not null default '',
    "category" text not null default '',
    "impulse_price" integer not null default 1000,
    "impulse_label" text not null default 'Impulso',
    "available_balance" integer not null default 0,
    "total_gross_earned" integer not null default 0,
    "total_fees_paid" integer not null default 0,
    "cbu_cvu" text not null default '',
    "alias" text not null default '',
    "bank_name" text not null default '',
    "cuit_cuil" text not null default '',
    "account_holder" text not null default '',
    "instagram" text not null default '',
    "twitter" text not null default '',
    "youtube" text not null default '',
    "twitch" text not null default '',
    "website" text not null default '',
    "is_verified" boolean not null default false,
    "created_at" timestamptz not null default now(),
    "updated_at" timestamptz not null default now()
  )`,
  `create table if not exists "goals" (
    "id" serial primary key,
    "creator_id" integer not null references "creators"("id") on delete cascade,
    "title" text not null,
    "description" text not null default '',
    "target_amount" integer not null,
    "current_amount" integer not null default 0,
    "status" text not null default 'active',
    "created_at" timestamptz not null default now(),
    "updated_at" timestamptz not null default now()
  )`,
  `create table if not exists "donations" (
    "id" serial primary key,
    "creator_id" integer not null references "creators"("id") on delete cascade,
    "goal_id" integer references "goals"("id") on delete set null,
    "donor_name" text not null default '',
    "donor_email" text not null default '',
    "is_anonymous" boolean not null default false,
    "impulse_count" integer not null default 1,
    "impulse_unit_price" integer not null default 0,
    "gross_amount" integer not null default 0,
    "fee_rate" integer not null default 5,
    "fee_amount" integer not null default 0,
    "net_amount" integer not null default 0,
    "message" text not null default '',
    "creator_reply" text not null default '',
    "payment_provider" text not null default 'Mercado Pago',
    "payment_status" text not null default 'completed',
    "mp_payment_id" text not null default '',
    "created_at" timestamptz not null default now()
  )`,
  `create table if not exists "withdrawals" (
    "id" serial primary key,
    "creator_id" integer not null references "creators"("id") on delete cascade,
    "amount" integer not null,
    "cbu_cvu" text not null default '',
    "alias" text not null default '',
    "bank_name" text not null default '',
    "account_holder" text not null default '',
    "cuit_cuil" text not null default '',
    "status" text not null default 'pending',
    "admin_note" text not null default '',
    "transfer_reference" text not null default '',
    "created_at" timestamptz not null default now(),
    "processed_at" timestamptz
  )`,
];

const INDEXES = [
  `create index if not exists "goals_creator_id_idx" on "goals" ("creator_id")`,
  `create index if not exists "donations_creator_id_idx" on "donations" ("creator_id")`,
  `create index if not exists "donations_created_at_idx" on "donations" ("created_at")`,
  `create index if not exists "withdrawals_creator_id_idx" on "withdrawals" ("creator_id")`,
];

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("Falta la variable de entorno DATABASE_URL.");
    process.exit(1);
  }

  const sql = postgres(connectionString, { max: 1, prepare: false });

  try {
    for (const statement of [...TABLES, ...INDEXES]) {
      await sql.unsafe(statement);
    }

    const rows = await sql`
      select table_name
      from information_schema.tables
      where table_schema = current_schema()
      order by table_name
    `;

    console.log("Esquema de Aguante listo. Tablas:", rows.map((row) => row.table_name).join(", "));
  } catch (error) {
    console.error("No se pudo crear el esquema:", error.message);
    process.exitCode = 1;
  } finally {
    await sql.end({ timeout: 5 });
  }
}

main();
