FROM node:26.15.0-bookworm-slim AS build
WORKDIR /app
RUN npm install --global pnpm@12.29.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ARG SITE_URL
RUN test -n "$SITE_URL" && pnpm check && pnpm build

FROM node:26.15.0-bookworm-slim
WORKDIR /app
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY --from=build /app/posts ./posts
ENV HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production PORT=3000
USER node
EXPOSE 3000
CMD ["node", "server.js"]
