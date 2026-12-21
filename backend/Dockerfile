FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /srv/app
COPY backend/package*.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY backend/src ./backend/src
COPY backend/scripts ./backend/scripts
COPY database/migrations ./database/migrations
USER node
EXPOSE 8080
CMD ["node", "backend/src/server.js"]
