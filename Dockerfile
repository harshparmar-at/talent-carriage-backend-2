# -------- Builder --------
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

COPY . .
RUN npm run build


# -------- Production --------
FROM node:22-alpine AS production

RUN apk add --no-cache tini

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force


COPY --chown=node:node prisma ./prisma

# Prisma client
COPY --from=builder --chown=node:node /app/node_modules/.prisma ./node_modules/.prisma

# App build
COPY --from=builder --chown=node:node /app/dist ./dist

# Entrypoint
COPY --chown=node:node entrypoint.sh /app/entrypoint.sh
RUN chmod +x /app/entrypoint.sh

USER node

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["/app/entrypoint.sh"]
