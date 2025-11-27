import { Request, Response, NextFunction } from 'express';  
import jwt from 'jsonwebtoken';  
import { PrismaClient } from '@prisma/client';  
  
export function authMiddleware(prisma: PrismaClient) {  
  return async (req: Request & { user?: any }, res: Response, next: NextFunction) => {  
    const authHeader = req.headers.authorization as string | undefined;  
    if (!authHeader) return res.status(401).json({ error: 'No token provided' });  
    const parts = authHeader.split(' ');  
    if (parts.length !== 2) return res.status(401).json({ error: 'Token error' });  
    const [scheme, token] = parts;  
    if (!/^Bearer$/i.test(scheme)) return res.status(401).json({ error: 'Token malformatted' });  
  
    try {  
      const payload: any = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'no-secret');  
      const user = await prisma.user.findUnique({ where: { id: payload.sub } });  
      if (!user) return res.status(401).json({ error: 'User not found' });  
      req.user = { id: user.id, email: user.email, role: user.role };  
      return next();  
    } catch (err) {  
      return res.status(401).json({ error: 'Token invalid' });  
    }  
  };  
}  
