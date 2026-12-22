FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY index.html main.jsx account.jsx offers.js style.css ./
COPY public public
RUN npm run build

FROM node:24-bookworm-slim AS checks
RUN apt-get update && apt-get install -y --no-install-recommends chromium && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /app /app
COPY app.js app.test.js demo.js ./
CMD ["sh","-c","npm test && node demo.js"]

FROM build AS deps
RUN npm prune --omit=dev

FROM node:24-bookworm-slim
WORKDIR /app
COPY --from=deps /app/node_modules node_modules
COPY --from=build /app/dist dist
COPY package.json app.js offers.js server.js ./
USER node
EXPOSE 3127
CMD ["node", "server.js"]

