FROM node:24-bookworm AS build
WORKDIR /repo
RUN npm install --global pnpm@11.25.0
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY src ./src
COPY migration ./migration
WORKDIR /repo/migration
RUN pnpm install --frozen-lockfile --ignore-scripts && pnpm --filter @printcraft/shared build && pnpm --filter @printcraft/web build

FROM nginx:alpine
COPY migration/apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/migration/apps/web/dist /usr/share/nginx/html
EXPOSE 80
