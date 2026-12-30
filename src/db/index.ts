import postgres from "postgres";

/**
 * Acceso a datos.
 *
 * El esquema de producción lo creó la app original y no podemos leer sus DDL
 * (las credenciales de la base están cifradas en Vercel). Por eso la capa de
 * datos no depende de una convención de nombres de columnas: resuelve los
 * nombres reales en `information_schema` y normaliza las filas a camelCase.
 */

/**
 * El cliente se guarda en `globalThis` a propósito: en desarrollo Next.js
 * empaqueta cada route por separado y, si el cliente viviera en el módulo,
 * cada bundle abriría su propia conexión. Con una única conexión compartida
 * por proceso se evita agotar el pool (y que el servidor de base la corte).
 */
const globalForDb = globalThis as unknown as { __aguanteSql?: postgres.Sql | null };

export function getSql(): postgres.Sql {
  if (globalForDb.__aguanteSql) return globalForDb.__aguanteSql;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL no está configurado. Agregá la variable de entorno en Vercel o en tu .env.local.",
    );
  }

  globalForDb.__aguanteSql = postgres(connectionString, {
    // Una sola conexión por instancia: en Vercel (serverless) cada función
    // abre su propio cliente y conviene no agotar el pool de Postgres.
    max: 1,
    idle_timeout: 20,
    prepare: false,
  });

  return globalForDb.__aguanteSql;
}

/** Códigos de error que indican que la conexión se cayó. */
const CONNECTION_ERROR_CODES = new Set([
  "ECONNRESET",
  "EPIPE",
  "ECONNREFUSED",
  "ETIMEDOUT",
  "ENOTFOUND",
  "57P01",
  "08000",
  "08003",
  "08006",
]);

function isConnectionError(error: unknown): boolean {
  const code = String((error as { code?: string })?.code ?? "");
  if (CONNECTION_ERROR_CODES.has(code)) return true;
  const message = String((error as { message?: string })?.message ?? "").toLowerCase();
  return (
    message.includes("connection terminated") ||
    message.includes("connection closed") ||
    message.includes("terminating connection")
  );
}

/** Cierra el cliente actual para que el próximo uso abra una conexión nueva. */
async function invalidateClient(): Promise<void> {
  const current = globalForDb.__aguanteSql;
  globalForDb.__aguanteSql = null;
  if (!current) return;
  try {
    await current.end({ timeout: 1 });
  } catch {
    // la conexión ya estaba caída
  }
}

/**
 * Ejecuta una operación contra la base y, si la conexión se cayó, reconecta y
 * reintenta una vez. En serverless las conexiones se cierran solas después de
 * un rato de inactividad y sin esto la primera consulta tras un ratoidle
 * fallaría.
 */
export async function withDbRetry<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (!isConnectionError(error)) throw error;
    console.warn("Se cayó la conexión con la base; se reintenta", (error as Error).message);
    await invalidateClient();
    return operation();
  }
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/* -------------------------------------------------------------------------- */
/*                            Normalización de filas                            */
/* -------------------------------------------------------------------------- */

/** `impulse_price` → `impulsePrice` */
export function toCamelCase(value: string): string {
  return value.replace(/[_-]+([a-zA-Z0-9])/g, (_, char: string) => char.toUpperCase());
}

/** Normaliza una fila de Postgres a un objeto camelCase con fechas ISO. */
export function normalizeRow<T>(row: Record<string, unknown>): T {
  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    output[toCamelCase(key)] = value instanceof Date ? value.toISOString() : value;
  }
  return output as T;
}

export function normalizeRows<T>(rows: Record<string, unknown>[]): T[] {
  return rows.map((row) => normalizeRow<T>(row));
}

/* -------------------------------------------------------------------------- */
/*                    Resolución de nombres de columnas reales                 */
/* -------------------------------------------------------------------------- */

/** Candidatos aceptados por cada campo lógico de cada tabla. */
export const COLUMN_CANDIDATES: Record<string, Record<string, string[]>> = {
  creators: {
    id: ["id"],
    userId: ["userId", "user_id"],
    username: ["username"],
    displayName: ["displayName", "display_name"],
    email: ["email"],
    bio: ["bio"],
    avatarUrl: ["avatarUrl", "avatar_url"],
    bannerUrl: ["bannerUrl", "banner_url"],
    category: ["category"],
    impulsePrice: ["impulsePrice", "impulse_price"],
    impulseLabel: ["impulseLabel", "impulse_label"],
    availableBalance: ["availableBalance", "available_balance"],
    totalGrossEarned: ["totalGrossEarned", "total_gross_earned"],
    totalFeesPaid: ["totalFeesPaid", "total_fees_paid"],
    cbuCvu: ["cbuCvu", "cbu_cvu"],
    alias: ["alias"],
    bankName: ["bankName", "bank_name"],
    cuitCuil: ["cuitCuil", "cuit_cuil"],
    accountHolder: ["accountHolder", "account_holder"],
    instagram: ["instagram"],
    twitter: ["twitter"],
    youtube: ["youtube"],
    twitch: ["twitch"],
    website: ["website"],
    isVerified: ["isVerified", "is_verified"],
    createdAt: ["createdAt", "created_at"],
    updatedAt: ["updatedAt", "updated_at"],
  },
  goals: {
    id: ["id"],
    creatorId: ["creatorId", "creator_id"],
    title: ["title"],
    description: ["description"],
    targetAmount: ["targetAmount", "target_amount"],
    currentAmount: ["currentAmount", "current_amount"],
    status: ["status"],
    createdAt: ["createdAt", "created_at"],
    updatedAt: ["updatedAt", "updated_at"],
  },
  donations: {
    id: ["id"],
    creatorId: ["creatorId", "creator_id"],
    goalId: ["goalId", "goal_id"],
    donorName: ["donorName", "donor_name"],
    donorEmail: ["donorEmail", "donor_email"],
    isAnonymous: ["isAnonymous", "is_anonymous"],
    impulseCount: ["impulseCount", "impulse_count"],
    impulseUnitPrice: ["impulseUnitPrice", "impulse_unit_price"],
    grossAmount: ["grossAmount", "gross_amount"],
    feeRate: ["feeRate", "fee_rate"],
    feeAmount: ["feeAmount", "fee_amount"],
    netAmount: ["netAmount", "net_amount"],
    message: ["message"],
    creatorReply: ["creatorReply", "creator_reply"],
    paymentProvider: ["paymentProvider", "payment_provider"],
    paymentStatus: ["paymentStatus", "payment_status"],
    mpPaymentId: ["mpPaymentId", "mp_payment_id"],
    createdAt: ["createdAt", "created_at"],
  },
  withdrawals: {
    id: ["id"],
    creatorId: ["creatorId", "creator_id"],
    amount: ["amount"],
    cbuCvu: ["cbuCvu", "cbu_cvu"],
    alias: ["alias"],
    bankName: ["bankName", "bank_name"],
    accountHolder: ["accountHolder", "account_holder"],
    cuitCuil: ["cuitCuil", "cuit_cuil"],
    status: ["status"],
    adminNote: ["adminNote", "admin_note"],
    transferReference: ["transferReference", "transfer_reference"],
    createdAt: ["createdAt", "created_at"],
    processedAt: ["processedAt", "processed_at"],
  },
  users: {
    id: ["id"],
    email: ["email"],
    name: ["name"],
    passwordHash: ["passwordHash", "password_hash"],
    provider: ["provider"],
    avatarUrl: ["avatarUrl", "avatar_url"],
    mpUserId: ["mpUserId", "mp_user_id"],
    mlUserId: ["mlUserId", "ml_user_id"],
    mpAccessToken: ["mpAccessToken", "mp_access_token"],
    mpRefreshToken: ["mpRefreshToken", "mp_refresh_token"],
    mpExpiresAt: ["mpExpiresAt", "mp_expires_at"],
    createdAt: ["createdAt", "created_at"],
    updatedAt: ["updatedAt", "updated_at"],
  },
};

const columnCache = new Map<string, Promise<string[]>>();

/**
 * Columnas reales de una tabla (cacheado por proceso).
 *
 * Se cachea la promesa —no el resultado— para que varias resoluciones de
 * columnas en paralelo compartan una sola consulta a `information_schema`.
 */
export async function tableColumns(table: string): Promise<string[]> {
  const cached = columnCache.get(table);
  if (cached) return cached;

  const pending = (async () => {
    const rows = await withDbRetry(async () => {
      const sql = getSql();
      return sql`
        select column_name
        from information_schema.columns
        where table_schema = current_schema() and table_name = ${table}
      `;
    });

    return (rows as unknown as { column_name: string }[]).map((row) => row.column_name);
  })();

  columnCache.set(table, pending);

  try {
    return await pending;
  } catch (error) {
    columnCache.delete(table);
    throw error;
  }
}

/** Nombre real de la columna para un campo lógico. */
export async function resolveColumn(table: string, field: string): Promise<string> {
  const columns = await tableColumns(table);
  const candidates = COLUMN_CANDIDATES[table]?.[field] ?? [field];

  for (const candidate of candidates) {
    const hit = columns.find((column) => column.toLowerCase() === candidate.toLowerCase());
    if (hit) return hit;
  }

  throw new Error(`La tabla "${table}" no tiene la columna "${field}"`);
}

/** ¿Existe la tabla en la base actual? */
export async function hasTable(table: string): Promise<boolean> {
  try {
    const columns = await tableColumns(table);
    return columns.length > 0;
  } catch {
    return false;
  }
}

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                    */
/* -------------------------------------------------------------------------- */

export type DbValue = string | number | boolean | null | Date;

/**
 * Fábrica de consultas: permite reintentar la consulta si la conexión se cae
 * (la consulta se vuelve a construir con la conexión nueva).
 */
export type QueryFactory = (sql: postgres.Sql) => postgres.PendingQuery<postgres.Row[]>;

/** Ejecuta un SELECT y devuelve filas normalizadas a camelCase. */
export async function selectRows<T>(
  query: postgres.PendingQuery<postgres.Row[]> | QueryFactory,
): Promise<T[]> {
  if (typeof query === "function") {
    return withDbRetry(async () => {
      const rows = (await query(getSql())) as unknown as Record<string, unknown>[];
      return normalizeRows<T>(rows);
    });
  }

  const rows = (await query) as unknown as Record<string, unknown>[];
  return normalizeRows<T>(rows);
}

/**
 * SELECT por campo, con los nombres de columna resueltos en tiempo de ejecución.
 * `orderBy` acepta el nombre lógico del campo (id, createdAt, ...).
 */
export async function selectByField<T>(
  table: string,
  filters: Record<string, DbValue>,
  options: { orderBy?: { field: string; direction?: "asc" | "desc" }; limit?: number } = {},
): Promise<T[]> {
  const entries = await Promise.all(
    Object.entries(filters).map(
      async ([field, value]) => [await resolveColumn(table, field), value] as const,
    ),
  );

  let query = `select * from "${table}"`;
  if (entries.length > 0) {
    query += ` where ${entries
      .map(([column], index) => `"${column}" = $${index + 1}`)
      .join(" and ")}`;
  }

  if (options.orderBy) {
    const column = await resolveColumn(table, options.orderBy.field);
    query += ` order by "${column}" ${options.orderBy.direction === "desc" ? "desc" : "asc"}`;
  }

  if (options.limit) {
    query += ` limit ${Number(options.limit)}`;
  }

  const rows = await withDbRetry(async () => {
    const sql = getSql();
    return sql.unsafe(
      query,
      entries.map(([, value]) => value) as postgres.SerializableParameter[],
    );
  });

  return normalizeRows<T>(rows as Record<string, unknown>[]);
}

/**
 * UPDATE por campo, con los nombres de columna resueltos en tiempo de ejecución.
 */
export async function runUpdate(
  table: string,
  values: Record<string, DbValue>,
  filters: Record<string, DbValue>,
): Promise<number> {
  const valueEntries = await Promise.all(
    Object.entries(values).map(
      async ([field, value]) => [await resolveColumn(table, field), value] as const,
    ),
  );
  const filterEntries = await Promise.all(
    Object.entries(filters).map(
      async ([field, value]) => [await resolveColumn(table, field), value] as const,
    ),
  );

  const assignments = valueEntries
    .map(([column], index) => `"${column}" = $${index + 1}`)
    .join(", ");
  const conditions = filterEntries
    .map(([column], index) => `"${column}" = $${valueEntries.length + index + 1}`)
    .join(" and ");

  const query = `update "${table}" set ${assignments} where ${conditions}`;
  const params = [
    ...valueEntries.map(([, value]) => value),
    ...filterEntries.map(([, value]) => value),
  ];

  const result = await withDbRetry(async () => {
    const sql = getSql();
    return sql.unsafe(query, params as postgres.SerializableParameter[]);
  });
  return result.count ?? 0;
}

/**
 * UPDATE atómico: suma (o resta) valores a columnas numéricas sin leerlas
 * antes. Evita carreras entre webhooks concurrentes.
 *
 * `increments` acepta números positivos o negativos; `floorAtZero` evita que
 * un saldo quede en negativo.
 */
export async function incrementRow(
  table: string,
  increments: Record<string, number>,
  filters: Record<string, DbValue>,
  options: { floorAtZero?: boolean } = {},
): Promise<number> {
  const valueEntries = await Promise.all(
    Object.entries(increments).map(
      async ([field, value]) => [await resolveColumn(table, field), value] as const,
    ),
  );
  const filterEntries = await Promise.all(
    Object.entries(filters).map(
      async ([field, value]) => [await resolveColumn(table, field), value] as const,
    ),
  );

  const assignments = valueEntries
    .map(([column], index) => {
      const expression = options.floorAtZero
        ? `greatest(0, "${column}" + $${index + 1})`
        : `"${column}" + $${index + 1}`;
      return `"${column}" = ${expression}`;
    })
    .join(", ");
  const conditions = filterEntries
    .map(([column], index) => `"${column}" = $${valueEntries.length + index + 1}`)
    .join(" and ");

  const query = `update "${table}" set ${assignments} where ${conditions}`;
  const params = [
    ...valueEntries.map(([, value]) => value),
    ...filterEntries.map(([, value]) => value),
  ];

  const result = await withDbRetry(async () => {
    const sql = getSql();
    return sql.unsafe(query, params as postgres.SerializableParameter[]);
  });
  return result.count ?? 0;
}

/**
 * Inserta (o actualiza con `conflictColumns`) una fila usando los nombres de
 * columna reales de la tabla.
 */
export async function insertRow(
  table: string,
  values: Record<string, DbValue>,
  options: { conflictColumns?: string[]; updateColumns?: string[] } = {},
): Promise<Record<string, unknown>[]> {
  const entries = Object.entries(values).filter(([, value]) => value !== undefined);
  if (entries.length === 0) return [];

  const resolved = await Promise.all(
    entries.map(async ([field, value]) => [await resolveColumn(table, field), value] as const),
  );

  const columns = resolved.map(([column]) => `"${column}"`);
  const placeholders = resolved.map((_, index) => `$${index + 1}`);
  const params = resolved.map(([, value]) => value);

  let query = `insert into "${table}" (${columns.join(", ")}) values (${placeholders.join(", ")})`;

  if (options.conflictColumns?.length) {
    const conflicts = await Promise.all(
      options.conflictColumns.map((field) => resolveColumn(table, field)),
    );
    const updates = options.updateColumns?.length
      ? await Promise.all(options.updateColumns.map((field) => resolveColumn(table, field)))
      : [];
    const action =
      updates.length > 0
        ? `do update set ${updates.map((column) => `"${column}" = excluded."${column}"`).join(", ")}`
        : "do nothing";
    query += ` on conflict (${conflicts.map((column) => `"${column}"`).join(", ")}) ${action}`;
  }

  query += " returning *";

  const rows = await withDbRetry(async () => {
    const sql = getSql();
    return sql.unsafe(query, params as postgres.SerializableParameter[]);
  });
  return rows as Record<string, unknown>[];
}
