# Architecture Overview
FlowPilot AI follows a modern client-server architecture.

## Frontend
- **React (Vite):** Single Page Application
- **State:** Zustand for Auth, React Query for server state
- **UI:** Tailwind CSS + Shadcn UI

## Backend
- **Express.js:** REST API
- **Prisma ORM:** Database abstraction
- **PostgreSQL:** Neon Serverless Database

## AI Integration
- Hugging Face Inference API for task generation with fallback mock mechanisms.
