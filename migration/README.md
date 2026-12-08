# PrintCraft migration submission

This isolated workspace is a runnable migration demo. The current team application stays in the repository root.

```mermaid
flowchart LR
  B[Browser] --> V[Vite and React]
  V --> N[NestJS and Fastify]
  V --> T[Existing Fabric, Three.js and laser UI]
  V --> S[Shared types, pricing and validation]
  N --> S
  N --> P[Demo Postgres or process memory]
```

- **Audit:** The original app uses local order storage, simulated integrations, and client-dependent commerce and authentication paths.
- **Workspace:** Vite web, NestJS API, shared schemas, integer-paise quotes, and isolated Prisma migrations.
- **Auth:** Signed demo staff sessions and protected order endpoints. Customer credentials, Google, refresh tokens, and full RBAC are pending.
- **Frontend:** Routes for Design Studio, 3D Packaging, Laser Cutting and Staff. Existing graphical tools are reused and dynamically imported. The artwork cart shows local design and quote entries. Demo checkout uses the separate server-priced catalog.
- **Orders:** The API creates catalog-priced demo orders with idempotency keys, validates status transitions, and writes history when using Postgres. Payments and fulfillment are simulated.
- **Storage and workers:** Local infrastructure is scaffolded. Private uploads, background proof/export processing and provider callbacks remain pending.
- **Hardening:** Request validation, loopback binding, origin checks, rate limit, security headers, status tests and CI checks. Cloud deployment and its verification are pending.

[Setup and deployment gates](docs/DEPLOYMENT.md) · [Launch checklist](docs/LAUNCH.md) · [Local Swagger UI](http://127.0.0.1:4100/api/docs)
