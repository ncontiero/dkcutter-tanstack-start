import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "@/env";
import * as schema from "./schema";

const createDb = () => {
{%- if dkcutter.useCloudflare %}
  const pool = new Pool({
    connectionString: env.DATABASE_URL,
    // A Worker can't use a connection opened by another request: close each one after its use, and
    // don't queue requests for a free one, which would share it too.
    maxUses: 1,
    max: Infinity,
  });
  // Closing a connection emits an error on Workers, which would otherwise be an uncaught exception.
  // Failed queries still reject.
  pool.on("error", () => {});
{%- else %}
  const pool = new Pool({ connectionString: env.DATABASE_URL });
  // An idle connection can drop (e.g. a database restart): the pool replaces it, so only log
  // the error, which would otherwise be an uncaught exception.
  pool.on("error", (error) => {
    console.error("Unexpected database pool error:", error);
  });
{%- endif %}

  return drizzle({
    client: pool,
    schema,
    // Write columns in camelCase in `schema.ts`, store them in snake_case.
    casing: "snake_case",
    logger: env.NODE_ENV === "development",
  });
};

// Reuse the connection pool across hot reloads in development.
const globalForDb = globalThis as unknown as {
  db: ReturnType<typeof createDb> | undefined;
};

export const db = globalForDb.db ?? createDb();

if (env.NODE_ENV !== "production") globalForDb.db = db;
