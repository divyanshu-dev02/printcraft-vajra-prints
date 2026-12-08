import { randomBytes } from "node:crypto";
import { defineConfig } from "@playwright/test";

const password =
  process.env.MIGRATION_E2E_PASSWORD ?? randomBytes(24).toString("hex");
const origin = "http://127.0.0.1:5173";
process.env.MIGRATION_E2E_PASSWORD = password;
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  use: {
    baseURL: origin,
    channel:
      process.env.PLAYWRIGHT_USE_SYSTEM_CHROME === "true"
        ? "chrome"
        : undefined,
  },
  webServer: [
    {
      command: "node ../api/dist/main.js",
      url: "http://127.0.0.1:4100/api/health",
      env: {
        MIGRATION_DATABASE_URL: "",
        MIGRATION_MODE: "demo",
        MIGRATION_HOST: "127.0.0.1",
        MIGRATION_PORT: "4100",
        MIGRATION_WEB_ORIGIN: origin,
        MIGRATION_STAFF_PASSWORD: password,
        MIGRATION_SESSION_SECRET: randomBytes(32).toString("hex"),
      },
    },
    {
      command: "pnpm dev",
      url: origin,
    },
  ],
});
