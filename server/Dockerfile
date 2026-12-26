# Build context: repository root (.)
FROM node:24-slim AS build
WORKDIR /repo

RUN (command -v corepack >/dev/null 2>&1 || npm install -g corepack) \
  && corepack enable \
  && corepack prepare pnpm@12.30.1 --activate

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/contracts/package.json packages/contracts/
COPY web/package.json web/
COPY server/package.json server/

RUN pnpm install --frozen-lockfile

COPY packages/contracts packages/contracts
COPY web web
COPY server server

RUN pnpm --filter @xilvoraink/web build \
  && pnpm --filter @xilvoraink/server build

# Runtime image: self-contained esbuild ESM bundles + Vite SPA static assets (zero node_modules)
FROM node:24-slim
WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=8787 \
    WEB_DIST_DIR=/app/public \
    UPLOADS_DIR=/data/uploads

RUN mkdir -p /data/uploads && chown -R node:node /data /app

COPY --from=build --chown=node:node /repo/server/dist ./dist
COPY --from=build --chown=node:node /repo/web/dist ./public

USER node
EXPOSE 8787
CMD ["node", "dist/index.js"]
