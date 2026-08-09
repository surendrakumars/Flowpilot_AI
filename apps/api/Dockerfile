FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
COPY apps/api/package.json apps/api/package.json
RUN npm install
COPY apps/api ./apps/api
RUN npm run prisma:generate -w @flowpilot/api && npm run build -w @flowpilot/api
WORKDIR /app/apps/api
EXPOSE 4000
CMD ["npm", "run", "start"]
