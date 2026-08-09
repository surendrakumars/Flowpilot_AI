# FlowPilot AI

![FlowPilot AI Dashboard](./screenshots/dashboard.png)

## Overview
FlowPilot AI is an AI-Powered Project Management Platform where teams can collaborate, manage projects, and generate tasks using AI.

## Features
- **Authentication:** Secure JWT login/registration
- **Kanban Board:** Drag & Drop task management
- **AI Task Generation:** Automatically generate task breakdowns from a prompt using Hugging Face (Llama 3.1)
- **Offline Fallback:** AI endpoints gracefully degrade without network access

## Tech Stack
- Frontend: React, Vite, Tailwind CSS, Shadcn UI, Zustand, React Query
- Backend: Express, Prisma, PostgreSQL (Neon)

## Installation
```bash
npm install
npx prisma db push --schema=apps/api/prisma/schema.prisma
npm run dev
```

## Deployment
Check `docs/DEPLOYMENT.md` for Vercel and Render instructions.

## License
MIT
