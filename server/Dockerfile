# Stage 1: Build native better-sqlite3 addon
FROM node:22-alpine AS builder
WORKDIR /app
RUN apk add --no-cache python3 make g++
COPY package.json ./
RUN npm install --omit=dev

# Stage 2: Minimal hardened runtime without build tools
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN mkdir -p /data && chown -R node:node /data /app

COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src

USER node
EXPOSE 3002

CMD ["node", "src/index.js"]
