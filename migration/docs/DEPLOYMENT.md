# Deployment and isolation

The new work lives under `migration/`, with its own pnpm lockfile, configuration and demo API. The shared Next.js project remains the reference implementation. The only root application changes exclude the separate workspace from the Next.js lint and TypeScript scopes.

## Local submission

1. From the repository root, install the existing app dependencies with `npm ci --ignore-scripts`. The Vite port refers to UI components and dependencies from this checkout.
2. Run `cd migration && pnpm install --frozen-lockfile && pnpm build`.
3. From `migration/`, run `pnpm demo`. It starts both loopback servers in memory-only mode and prints a temporary staff password. Open `http://127.0.0.1:5173`. API docs are at `http://127.0.0.1:4100/api/docs`.
4. Open Design Studio, 3D Packaging and Laser Cutting. Then place an order from Demo Checkout with a synthetic email, open Staff, sign in and simulate each status transition.

### Optional local Postgres

Run `docker compose up -d postgres` from `migration`, then export `MIGRATION_DATABASE_URL=postgresql://printcraft:local-demo@127.0.0.1:5448/printcraft_migration`. Run `pnpm --filter @printcraft/api db:migrate` against that local URL. Set an independent `MIGRATION_SESSION_SECRET` (32+ characters) and `MIGRATION_STAFF_PASSWORD` (12+ characters), run `pnpm --filter @printcraft/api start` in that terminal, and run `pnpm --filter @printcraft/web dev` in a second terminal. Verify `/api/ready` reports `postgres`. Without the variable, the API uses process memory.

The existing project's env files are outside this configuration. Keep the local URL and demo credentials separate from all staging and production credentials. Redis is present in Compose for local worker development.

### Docker demo

Set the two independent local secrets as described above. From `migration/`, run `docker compose --profile stack up --build` and open `http://127.0.0.1:5188`. Only the web entry point and loopback infrastructure ports are published. The API container migrates its isolated Compose database before accepting requests.

## Cloud release gates

The demo deliberately binds to loopback and permits only loopback or the Compose Postgres host. A hosted release requires replacing demo staff authentication, enabling approved startup config for hosted staging, and verifying the cutover with dedicated credentials. The planned split is Vercel for the web and an approved Node host for NestJS and workers, with a separate Supabase Postgres project and Redis. Host choice, secrets, DNS, and budget require owner approval. Production promotion follows staging acceptance and a restore drill.

Separate staging and production with distinct auth, buckets, queues, databases, and Razorpay webhook secrets. Validate public route prerendering and canonical URLs before enabling indexing. Deploy PR verification independently of publishing; do not attach a live deployment token to the demo pipeline.
