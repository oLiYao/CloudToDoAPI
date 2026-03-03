FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
COPY migrations ./migrations
COPY knexfile.cjs ./knexfile.cjs
COPY openapi.yaml ./openapi.yaml

RUN npm run build

FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --from=build /app/dist ./dist
COPY --from=build /app/migrations ./migrations
COPY --from=build /app/knexfile.cjs ./knexfile.cjs
COPY --from=build /app/openapi.yaml ./openapi.yaml

EXPOSE 8080

CMD ["sh", "-c", "npm run migrate:latest && node dist/index.js"]

