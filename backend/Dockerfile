FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /srv/app/backend
COPY backend/package*.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY backend/src ./src
COPY backend/scripts ./scripts
COPY database/migrations ../database/migrations
USER node
EXPOSE 8080
CMD ["node", "src/server.js"]
