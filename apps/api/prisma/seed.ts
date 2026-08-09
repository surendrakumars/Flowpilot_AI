import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const user = await prisma.user.upsert({
    where: { email: 'demo@flowpilot.ai' },
    update: {},
    create: {
      email: 'demo@flowpilot.ai',
      name: 'Demo User',
      password: hashedPassword,
    }
  });

  const project = await prisma.project.create({
    data: {
      title: 'FlowPilot SaaS Launch',
      description: 'Go-to-market plan and final polish features for our Q3 launch.',
      userId: user.id
    }
  });

  const tasksData = [
    // COMPLETED
    { title: 'Design DB Schema', description: 'Create Prisma models for Users, Projects, and Tasks', status: 'COMPLETED', priority: 'High' },
    { title: 'Setup Express App', description: 'Initialize backend with TypeScript and Express', status: 'COMPLETED', priority: 'High' },
    { title: 'Initialize Vite', description: 'Setup React, Tailwind, and Shadcn', status: 'COMPLETED', priority: 'High' },
    { title: 'Configure Neon DB', description: 'Setup serverless PostgreSQL', status: 'COMPLETED', priority: 'Medium' },
    
    // IN PROGRESS
    { title: 'Integrate AI Tasks', description: 'Connect Hugging Face Llama 3.1 for task generation', status: 'IN_PROGRESS', priority: 'High' },
    { title: 'Implement Auth', description: 'JWT login and registration flows', status: 'IN_PROGRESS', priority: 'High' },
    { title: 'Build Kanban UI', description: 'Drag and drop interface using native HTML5', status: 'IN_PROGRESS', priority: 'Medium' },
    { title: 'Add Toast Notifications', description: 'Use Sonner for global success/error feedback', status: 'IN_PROGRESS', priority: 'Medium' },
    
    // TODO
    { title: 'Setup GitHub Actions', description: 'CI/CD pipeline for automated testing', status: 'TODO', priority: 'Medium' },
    { title: 'Write E2E Tests', description: 'Puppeteer or Playwright test suite', status: 'TODO', priority: 'Low' },
    { title: 'Deploy Frontend to Vercel', description: 'Connect repo and configure build settings', status: 'TODO', priority: 'High' },
    { title: 'Deploy Backend to Render', description: 'Deploy API service and configure env vars', status: 'TODO', priority: 'High' },
    { title: 'Create Documentation', description: 'Write README, API docs, and deployment guides', status: 'TODO', priority: 'Medium' },
    { title: 'Record Demo Video', description: 'Create 2-minute walkthrough for marketing', status: 'TODO', priority: 'Low' },
    { title: 'Prepare Pitch Deck', description: 'Slides for seed funding round', status: 'TODO', priority: 'High' }
  ];

  for (const t of tasksData) {
    await prisma.task.create({
      data: {
        title: t.title,
        description: t.description,
        status: t.status as any,
        priority: t.priority,
        projectId: project.id,
        userId: user.id
      }
    });
  }

  console.log('Seed completed. Demo user created: demo@flowpilot.ai');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
