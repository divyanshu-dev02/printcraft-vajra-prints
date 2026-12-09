import { Pool, type PoolConfig, type QueryResult, type QueryResultRow } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __printcraftPgPool?: Pool;
};

function buildPoolConfig(databaseUrl: string): PoolConfig {
  let parsed: URL;
  try {
    parsed = new URL(databaseUrl);
  } catch {
    throw new Error("Invalid DATABASE_URL configuration.");
  }

  const isLocal =
    parsed.hostname === "localhost" ||
    parsed.hostname === "127.0.0.1" ||
    parsed.hostname === "::1";
  const sslMode = parsed.searchParams.get("sslmode");

  let ssl: PoolConfig["ssl"];
  if (!isLocal && sslMode !== "disable") {
    if (
      (sslMode === "require" || sslMode === "prefer") &&
      !parsed.searchParams.has("sslrootcert") &&
      !parsed.searchParams.has("uselibpqcompat")
    ) {
      // Allow Supabase pooler certificates without pg v8.23 deprecation warning.
      parsed.searchParams.set("uselibpqcompat", "true");
    } else if (!sslMode && !parsed.searchParams.has("ssl")) {
      ssl = { rejectUnauthorized: false };
    }
  }

  return {
    connectionString: parsed.toString(),
    ...(ssl !== undefined ? { ssl } : {}),
    max: 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000,
  };
}

export function getPool(): Pool {
  if (globalForDb.__printcraftPgPool) {
    return globalForDb.__printcraftPgPool;
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is not set.");
  }

  const pool = new Pool(buildPoolConfig(databaseUrl));
  pool.on("error", (err) => {
    console.error("Unexpected PostgreSQL pool error:", err.message);
  });

  globalForDb.__printcraftPgPool = pool;
  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: readonly unknown[]
): Promise<QueryResult<T>> {
  const pool = getPool();
  return pool.query<T>(text, params ? [...params] : undefined);
}

export async function closePool(): Promise<void> {
  if (globalForDb.__printcraftPgPool) {
    const pool = globalForDb.__printcraftPgPool;
    globalForDb.__printcraftPgPool = undefined;
    await pool.end();
  }
}
