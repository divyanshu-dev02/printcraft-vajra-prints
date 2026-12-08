import { z } from "zod";
import { requireLocalDatabase } from "./local-database";

const env = z
  .object({
    MIGRATION_HOST: z.enum(["127.0.0.1", "0.0.0.0"]).default("127.0.0.1"),
    MIGRATION_MODE: z.literal("demo").default("demo"),
    MIGRATION_PORT: z.coerce.number().int().min(1024).max(65535).default(4100),
    MIGRATION_WEB_ORIGIN: z.string().url().default("http://127.0.0.1:5173"),
    MIGRATION_DATABASE_URL: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.string().url().optional(),
    ),
    MIGRATION_STAFF_PASSWORD: z.string().min(12),
    MIGRATION_SESSION_SECRET: z.string().min(32),
  })
  .parse(process.env);

if (env.MIGRATION_DATABASE_URL)
  requireLocalDatabase(env.MIGRATION_DATABASE_URL);
export default env;
