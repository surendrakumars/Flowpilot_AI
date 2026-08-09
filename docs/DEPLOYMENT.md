# Deployment Guide
## Frontend (Vercel)
1. Import repository to Vercel.
2. Root directory: `apps/web`
3. Framework: `Vite`
4. Set env variables.

## Backend (Render)
1. Create Web Service on Render.
2. Root directory: `apps/api`
3. Build command: `npm install && npx prisma generate && npm run build`
4. Start command: `npm start`
5. Set env variables.

## Database (Neon)
1. Create Neon PostgreSQL database.
2. Copy `DATABASE_URL`.
