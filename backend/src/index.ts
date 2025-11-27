import express from 'express';  
import cors from 'cors';  
import helmet from 'helmet';  
import dotenv from 'dotenv';  
import { PrismaClient } from '@prisma/client';  
import authRoutes from './routes/auth';  
import tripsRoutes from './routes/trips';  
import platformsRoutes from './routes/platforms';  
  
dotenv.config();  
const app = express();  
const prisma = new PrismaClient();  
  
app.use(helmet());  
app.use(cors());  
app.use(express.json());  
  
app.get('/health', (req, res) => res.json({ ok: true }));  
  
app.use('/auth', authRoutes(prisma));  
app.use('/trips', tripsRoutes(prisma));  
app.use('/platforms', platformsRoutes(prisma));  
  
app.use((err: any, req: any, res: any, next: any) => {  
  console.error(err);  
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });  
});  
  
const port = process.env.PORT || 4000;  
app.listen(port, () => {  
  console.log(`Backend running on port ${port}`);  
});  
