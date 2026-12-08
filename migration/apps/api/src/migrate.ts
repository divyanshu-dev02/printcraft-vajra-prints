import { spawnSync } from "node:child_process";
import { requireLocalDatabase } from "./local-database";

const url = process.env.MIGRATION_DATABASE_URL;
if (!url) throw new Error("MIGRATION_DATABASE_URL is required.");
requireLocalDatabase(url);
const result = spawnSync("prisma", ["migrate", "deploy"], { stdio: "inherit" });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
