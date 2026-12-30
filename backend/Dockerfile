FROM node:24-alpine AS client
WORKDIR /app
COPY package.json package-lock.json prisma.config.js ./
COPY prisma ./prisma
RUN npm ci --include=dev --omit=optional && npm run build

FROM node:24-alpine

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .
COPY --from=client /app/node_modules/.prisma ./node_modules/.prisma

USER node
EXPOSE 4000
CMD ["node", "src/server.js"]
