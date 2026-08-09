import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from 'process';
import { prisma } from '../lib/prisma.js';
import { auth, AuthRequest } from '../middleware.js';

export const authRouter = Router();

const JWT_SECRET = env.JWT_SECRET || 'fallback-secret';

authRouter.post('/register', async (req, res) => {
  console.log('--- REGISTRATION REQUEST ---');
  console.log('Body:', req.body);
  try {
    const { email, password, name } = z.object({
      email: z.string().email(),
      password: z.string().min(6),
      name: z.string().min(2),
    }).parse(req.body);
    console.log('Validation passed:', { email, name });

    const existingUser = await prisma.user.findUnique({ where: { email } });
    console.log('Existing user check:', existingUser ? 'FOUND' : 'NOT FOUND');
    if (existingUser) {
      console.log('Returning 409 Email exists');
      return res.status(409).json({ error: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, name, password: hashedPassword },
    });
    console.log('Prisma query success. User inserted:', user.id);

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET);
    console.log('JWT generated successfully');
    res.status(201).json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (err: any) {
    console.error('Registration Error Exception:', err);
    res.status(400).json({ error: err.message });
  }
});

authRouter.post('/login', async (req, res) => {
  try {
    const { email, password } = z.object({
      email: z.string().email(),
      password: z.string(),
    }).parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

authRouter.get('/me', auth, async (req: AuthRequest, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user: { id: user.id, email: user.email, name: user.name } });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

authRouter.put('/profile', auth, async (req: AuthRequest, res) => {
  try {
    const { name, password } = z.object({
      name: z.string().min(2).optional(),
      password: z.string().min(6).optional(),
    }).parse(req.body);

    const updateData: any = {};
    if (name) updateData.name = name;
    if (password) updateData.password = await bcrypt.hash(password, 10);

    const user = await prisma.user.update({
      where: { id: req.user!.userId },
      data: updateData,
    });

    res.json({ user: { id: user.id, email: user.email, name: user.name } });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});
