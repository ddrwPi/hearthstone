# Hearthmark: the built game and its save-sync server in one small image.
FROM node:22-alpine AS build
WORKDIR /app
# cwebp, which turns the sprites into WebP as the game is built (vite.config.js)
RUN apk add --no-cache libwebp-tools
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY server ./server
# Saves live in /data (a volume); created here so the volume starts out owned by the unprivileged user.
RUN mkdir /data && chown node:node /data
ENV PORT=3000 DATA_DIR=/data TRUST_PROXY=1 NODE_ENV=production
USER node
EXPOSE 3000
CMD ["node", "server/server.mjs"]
