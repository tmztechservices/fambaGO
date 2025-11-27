import { Router } from 'express';  
import { PrismaClient } from '@prisma/client';  
import { authMiddleware } from '../middleware/auth';  
  
export default function (prisma: PrismaClient) {  
  const router = Router();  
  
  router.post('/', authMiddleware(prisma), async (req: any, res) => {  
    const { name } = req.body;  
    const userId = req.user.id;  
    const platform = await prisma.platform.create({ data: { name, ownerId: userId } });  
    res.json(platform);  
  });  
  
  router.post('/:id/reset', authMiddleware(prisma), async (req: any, res: any) => {  
    const platformId = req.params.id;  
    const { overrideSecret } = req.body;  
    const platform = await prisma.platform.findUnique({ where: { id: platformId }, include: { trips: true } });  
    if (!platform) return res.status(404).json({ error: 'Platform not found' });  
  
    const active = platform.trips.some((t: any) => t.status === 'ENROUTE');  
    if (active && overrideSecret !== process.env.RESET_ADMIN_PASSWORD) {  
      return res.status(400).json({ error: 'There are active trips. Provide overrideSecret to force reset.' });  
    }  
  
    await prisma.$transaction([  
      prisma.trip.deleteMany({ where: { platformId } })  
    ]);  
  
    await prisma.platform.update({ where: { id: platformId }, data: { lastResetAt: new Date() } });  
  
    res.json({ ok: true, message: 'Platform reset to zero' });  
  });  
  
  return router;  
}  
