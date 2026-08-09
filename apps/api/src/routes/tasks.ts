import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { auth, AuthRequest } from '../middleware.js';

export const taskRouter = Router();
taskRouter.use(auth);

taskRouter.get('/', async (req: AuthRequest, res) => {
  try {
    const { projectId, search } = req.query;
    const whereClause: any = { userId: req.user!.userId };
    if (projectId && typeof projectId === 'string') whereClause.projectId = projectId;
    if (search && typeof search === 'string') {
      whereClause.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const tasks = await prisma.task.findMany({
      where: whereClause,
      orderBy: { order: 'asc' },
    });
    res.json(tasks);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

taskRouter.post('/', async (req: AuthRequest, res) => {
  try {
    const { title, description, status, priority, projectId } = z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      status: z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED']).optional(),
      priority: z.string().optional(),
      projectId: z.string(),
    }).parse(req.body);

    const project = await prisma.project.findFirst({ where: { id: projectId, userId: req.user!.userId } });
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const maxOrderTask = await prisma.task.findFirst({
      where: { projectId, status: status || 'TODO' },
      orderBy: { order: 'desc' },
    });
    const order = maxOrderTask ? maxOrderTask.order + 1 : 0;

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status: status || 'TODO',
        priority,
        projectId,
        userId: req.user!.userId,
        order,
      },
    });
    res.status(201).json(task);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

taskRouter.put('/:id', async (req: AuthRequest, res) => {
  try {
    const { title, description, status, priority, order } = z.object({
      title: z.string().min(1).optional(),
      description: z.string().optional(),
      status: z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED']).optional(),
      priority: z.string().optional(),
      order: z.number().optional(),
    }).parse(req.body);

    const task = await prisma.task.updateMany({
      where: { id: req.params.id as string, userId: req.user!.userId },
      data: { title, description, status, priority, order },
    });
    
    if (task.count === 0) return res.status(404).json({ error: 'Task not found' });
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

taskRouter.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const task = await prisma.task.deleteMany({
      where: { id: req.params.id as string, userId: req.user!.userId },
    });
    if (task.count === 0) return res.status(404).json({ error: 'Task not found' });
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});
