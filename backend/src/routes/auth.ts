import { Router } from 'express';  
import bcrypt from 'bcryptjs';  
import jwt from 'jsonwebtoken';  
import { PrismaClient } from '@prisma/client';  
  
export default function (prisma: PrismaClient) {  
  const router = Router();  
  
  router.post('/register', async (req, res) => {  
    const { email, password, name } = req.body;  
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });  
    const existing = await prisma.user.findUnique({ where: { email } });  
    if (existing) return res.status(400).json({ error: 'email already registered' });  
    const hashed = await bcrypt.hash(password, 10);  
    const user = await prisma.user.create({ data: { email, password: hashed, name } });  
    res.json({ id: user.id, email: user.email });  
  });  
  
  router.post('/login', async (req, res) => {  
    const { email, password } = req.body;  
    const user = await prisma.user.findUnique({ where: { email } });  
    if (!user) return res.status(400).json({ error: 'invalid credentials' });  
    const ok = await bcrypt.compare(password, user.password);  
    if (!ok) return res.status(400).json({ error: 'invalid credentials' });  
  
    const accessToken = jwt.sign({ sub: user.id }, process.env.JWT_ACCESS_SECRET || 'no-secret', { expiresIn: '15m' });  
    const refreshToken = jwt.sign({ sub: user.id }, process.env.JWT_REFRESH_SECRET || 'no-refresh', { expiresIn: '30d' });  
  
    await prisma.session.create({  
      data: {  
        userId: user.id,  
        token: refreshToken,  
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)  
      }  
    });  
  
    res.json({ accessToken, refreshToken });  
  });  
  
  router.post('/refresh', async (req, res) => {  
    const { refreshToken } = req.body;  
    if (!refreshToken) return res.status(400).json({ error: 'refreshToken required' });  
    try {  
      const payload: any = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'no-refresh');  
      const session = await prisma.session.findFirst({ where: { userId: payload.sub, token: refreshToken } });  
      if (!session) return res.status(401).json({ error: 'Invalid session' });  
      const accessToken = jwt.sign({ sub: payload.sub }, process.env.JWT_ACCESS_SECRET || 'no-secret', { expiresIn: '15m' });  
      res.json({ accessToken });  
    } catch (err) {  
      return res.status(401).json({ error: 'Invalid refresh token' });  
    }  
  });  
  
  router.post('/logout', async (req, res) => {  
    const { refreshToken } = req.body;  
    if (!refreshToken) return res.json({ ok: true });  
    await prisma.session.deleteMany({ where: { token: refreshToken } });  
    res.json({ ok: true });  
  });  
  
  return router;  
}  
