FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/* && npm install --global pnpm@11.25.0
WORKDIR /app
COPY migration/ ./
RUN pnpm install --frozen-lockfile --ignore-scripts && pnpm --filter @printcraft/shared build && pnpm --filter @printcraft/api build
USER node
ENV MIGRATION_HOST=0.0.0.0
EXPOSE 4100
CMD ["node", "apps/api/dist/main.js"]
