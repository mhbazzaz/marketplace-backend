# ---- Stage 1: Build ----
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

RUN npm install -g pnpm@9.1.0

COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm run build

# ---- Stage 2: Production ----
FROM node:20-alpine

WORKDIR /usr/src/app
ENV NODE_ENV=production

COPY package.json pnpm-lock.yaml ./

RUN npm install -g pnpm@9.1.0 && pnpm install --frozen-lockfile --prod

COPY --from=builder /usr/src/app/dist ./dist
RUN chown -R node:node /usr/src/app
USER node
EXPOSE 3020
CMD ["node", "-r", "tsconfig-paths/register", "dist/main.js"]
