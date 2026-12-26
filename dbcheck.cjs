/**
 * Chequea la conexión a la base y resume el contenido.
 *
 *   DATABASE_URL=postgres://... node dbcheck.cjs
 */

const postgres = require("postgres");

const TABLES = ["users", "creators", "goals", "donations", "withdrawals"];

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("Falta la variable de entorno DATABASE_URL.");
    process.exit(1);
  }

  const sql = postgres(connectionString, { max: 1, prepare: false });

  try {
    const now = await sql`select now() as now`;
    console.log("Conexión OK · servidor:", now[0].now);

    for (const table of TABLES) {
      const exists = await sql`
        select 1 from information_schema.tables
        where table_schema = current_schema() and table_name = ${table}
      `;

      if (!exists.length) {
        console.log(`- ${table}: no existe`);
        continue;
      }

      const count = await sql.unsafe(`select count(*)::int as total from "${table}"`);
      console.log(`- ${table}: ${count[0].total} filas`);
    }
  } catch (error) {
    console.error("Error de conexión:", error.message);
    process.exitCode = 1;
  } finally {
    await sql.end({ timeout: 5 });
  }
}

main();
