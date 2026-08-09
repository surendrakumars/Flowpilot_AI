import { Router } from 'express';
import { z } from 'zod';
import { auth, AuthRequest } from '../middleware.js';
import { AiService } from '../services/ai.service.js';

export const aiRouter = Router();
aiRouter.use(auth);

aiRouter.post('/generate-tasks', async (req: AuthRequest, res) => {
  try {
    const { description } = z.object({
      description: z.string().min(5),
    }).parse(req.body);

    const { source, tasks: generatedTasks } = await AiService.generateTasks(description);

    // Map AI's "status" (e.g., "Todo") to our DB enum ("TODO")
    const tasks = generatedTasks.map(t => ({
      ...t,
      status: t.status.toUpperCase() === 'TODO' ? 'TODO' 
            : t.status.toUpperCase() === 'IN PROGRESS' ? 'IN_PROGRESS' 
            : t.status.toUpperCase() === 'COMPLETED' ? 'COMPLETED' 
            : 'TODO'
    }));

    res.json({ source, tasks });
  } catch (err: any) {
    console.error('AI Route Error:', err);
    res.status(500).json({ error: err.message || 'Failed to generate tasks' });
  }
});
