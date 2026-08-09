import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { auth, AuthRequest } from '../middleware.js';

export const projectRouter = Router();
projectRouter.use(auth);

// Get Dashboard Stats
projectRouter.get('/dashboard-stats', async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.userId;
    const [totalProjects, totalTasks, completedTasks, recentProjects] = await Promise.all([
      prisma.project.count({ where: { userId } }),
      prisma.task.count({ where: { userId } }),
      prisma.task.count({ where: { userId, status: 'COMPLETED' } }),
      prisma.project.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        include: { _count: { select: { tasks: true } } },
      }),
    ]);
    
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    res.json({
      totalProjects,
      totalTasks,
      completedTasks,
      progress,
      recentProjects,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

projectRouter.get('/', async (req: AuthRequest, res) => {
  try {
    const projects = await prisma.project.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { tasks: true } },
      }
    });
    res.json(projects);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

projectRouter.get('/:id', async (req: AuthRequest, res) => {
  try {
    const project = await prisma.project.findFirst({
      where: { id: req.params.id as string, userId: req.user!.userId },
      include: { tasks: { orderBy: { order: 'asc' } } },
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

projectRouter.post('/', async (req: AuthRequest, res) => {
  try {
    const { title, description } = z.object({
      title: z.string().min(1),
      description: z.string().optional(),
    }).parse(req.body);

    const project = await prisma.project.create({
      data: { title, description, userId: req.user!.userId },
    });
    res.status(201).json(project);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

projectRouter.put('/:id', async (req: AuthRequest, res) => {
  try {
    const { title, description } = z.object({
      title: z.string().min(1).optional(),
      description: z.string().optional(),
    }).parse(req.body);

    const project = await prisma.project.updateMany({
      where: { id: req.params.id as string, userId: req.user!.userId },
      data: { title, description },
    });
    
    if (project.count === 0) return res.status(404).json({ error: 'Project not found' });
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

projectRouter.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const project = await prisma.project.deleteMany({
      where: { id: req.params.id as string, userId: req.user!.userId },
    });
    if (project.count === 0) return res.status(404).json({ error: 'Project not found' });
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});
