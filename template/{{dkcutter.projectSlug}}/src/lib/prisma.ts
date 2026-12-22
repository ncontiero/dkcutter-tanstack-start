import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "@/env";
import { PrismaClient } from "./generated/prisma/client";

{% if dkcutter.useCloudflare -%}
const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
  // A Worker can't use a connection opened by another request: close each one after its use, and
  // don't queue requests for a free one, which would share it too.
  maxUses: 1,
  max: Infinity,
});
{% else -%}
const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
{% endif -%}
const createPrismaClient = () =>
  new PrismaClient({
    log:
      env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    adapter,
  });

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
