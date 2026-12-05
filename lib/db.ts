import "server-only";
import postgres from "postgres";

const globalForSql = globalThis as typeof globalThis & {
  __spurMusicSql?: postgres.Sql;
};

function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not configured.");

  return postgres(url, {
    max: 5,
    prepare: false,
    idle_timeout: 20,
    connect_timeout: 15,
    transform: postgres.toCamel,
  });
}

export const sql = globalForSql.__spurMusicSql ?? connect();

if (process.env.NODE_ENV !== "production") {
  globalForSql.__spurMusicSql = sql;
}
