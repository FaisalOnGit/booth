# syntax=docker/dockerfile:1

FROM --platform=$BUILDPLATFORM oven/bun:1-alpine AS builder
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY tsconfig.json tsconfig.app.json tsconfig.node.json vite.config.ts index.html ./
COPY public ./public
COPY src ./src
COPY server ./server

RUN bun run build

FROM --platform=$BUILDPLATFORM oven/bun:1-alpine AS runtime-deps
WORKDIR /app

COPY package.json ./
RUN bun -e "const p=JSON.parse(await Bun.file('package.json').text()); p.dependencies={express:p.dependencies.express}; delete p.devDependencies; await Bun.write('package.json', JSON.stringify(p,null,2));" \
  && bun install --production

FROM oven/bun:1-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production \
    PORT=4400 \
    HOST=0.0.0.0 \
    DB_PATH=/app/data/brutal-booth.sqlite

COPY --from=runtime-deps /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/public/samples ./public/samples

RUN mkdir -p /app/data/uploads && chown -R bun:bun /app

USER bun
EXPOSE 4400
VOLUME ["/app/data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD bun -e "fetch('http://127.0.0.1:'+(process.env.PORT||4400)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["bun", "server/index.ts"]
