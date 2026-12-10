# Bygg klienten
FROM node:25-alpine AS client-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Ferdig image
FROM node:25-alpine
WORKDIR /app/server
ENV NODE_ENV=production

COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/ ./

# Serveren leser den ferdige klienten herfra (se server/src/app.js)
COPY --from=client-builder /app/client/dist /app/client/dist

# Kjør uten administratorrettigheter
USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT:-3000}/api/health" || exit 1

CMD ["node", "src/index.js"]
