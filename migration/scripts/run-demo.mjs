import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const api = here("../apps/api/dist/main.js");
if (!existsSync(api)) {
  console.error("Run pnpm build in migration/ before starting the demo.");
  process.exit(1);
}
const password = randomBytes(16).toString("hex");
const env = {
  ...process.env,
  MIGRATION_MODE: "demo",
  MIGRATION_HOST: "127.0.0.1",
  MIGRATION_PORT: "4100",
  MIGRATION_WEB_ORIGIN: "http://127.0.0.1:5173",
  MIGRATION_DATABASE_URL: "",
  MIGRATION_STAFF_PASSWORD: password,
  MIGRATION_SESSION_SECRET: randomBytes(32).toString("hex"),
};
const apiProcess = spawn(process.execPath, [api], { env, stdio: "inherit" });
const webProcess = spawn("pnpm", ["dev"], {
  cwd: here("../apps/web"),
  stdio: "inherit",
});
const stop = () => {
  apiProcess.kill();
  webProcess.kill();
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
for (const child of [apiProcess, webProcess]) {
  child.on("exit", (code) => {
    process.exitCode = code ?? process.exitCode;
    stop();
  });
  child.on("error", (error) => {
    console.error(error.message);
    process.exitCode = 1;
    stop();
  });
}
console.log("Demo URL: http://127.0.0.1:5173");
console.log("Temporary local staff password:", password);
