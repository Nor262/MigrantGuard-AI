# Build from the repository root: docker build -f apps/web/Dockerfile .
FROM node:24-alpine AS build
WORKDIR /app
RUN corepack enable
COPY . .
# The workspace pins Node 22 for Expo; pnpm cannot fetch it on Alpine and the web app does not need it.
RUN sed -i "/^useNodeVersion/d" pnpm-workspace.yaml
RUN pnpm install --frozen-lockfile --filter migrantguard --filter "@migrantguard/web..."
RUN pnpm exec turbo run build --filter=@migrantguard/web

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000 FILES_DIR=/data/files
RUN mkdir -p /data/files && chown -R node:node /data
COPY --from=build /app/apps/web/.next/standalone ./
COPY --from=build /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /app/apps/web/public ./apps/web/public
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
