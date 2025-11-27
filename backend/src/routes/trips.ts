import { Router } from 'express';  
import { PrismaClient } from '@prisma/client';  
import { authMiddleware } from '../middleware/auth';  
import fetch from 'node-fetch';  
  
export default function (prisma: PrismaClient) {  
  const router = Router();  
  
  router.post('/', authMiddleware(prisma), async (req: any, res) => {  
    const { platformId, riderName, originLat, originLng, destLat, destLng } = req.body;  
    const trip = await prisma.trip.create({  
      data: { platformId, riderName, originLat, originLng, destLat, destLng }  
    });  
    res.json(trip);  
  });  
  
  router.get('/platform/:platformId', authMiddleware(prisma), async (req: any, res) => {  
    const { platformId } = req.params;  
    const trips = await prisma.trip.findMany({ where: { platformId }, orderBy: { createdAt: 'desc' } });  
    res.json(trips);  
  });  
  
  router.post('/:id/start', authMiddleware(prisma), async (req: any, res) => {  
    const id = req.params.id;  
    const trip = await prisma.trip.update({ where: { id }, data: { status: 'ENROUTE', startedAt: new Date() } });  
    res.json(trip);  
  });  
  
  router.post('/:id/arrived', authMiddleware(prisma), async (req: any, res) => {  
    const id = req.params.id;  
    const trip = await prisma.trip.update({ where: { id }, data: { status: 'ARRIVED', arrivedAt: new Date() } });  
    res.json(trip);  
  });  
  
  router.post('/:id/finish', authMiddleware(prisma), async (req: any, res) => {  
    const id = req.params.id;  
    const trip = await prisma.trip.update({ where: { id }, data: { status: 'FINISHED', finishedAt: new Date() } });  
    res.json(trip);  
  });  
  
  router.post('/directions', authMiddleware(prisma), async (req: any, res) => {  
    const { origin, destination } = req.body;  
    const provider = process.env.MAP_PROVIDER || 'MAPBOX';  
    if (provider === 'MAPBOX') {  
      const key = process.env.MAPBOX_API_KEY;  
      const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?geometries=geojson&access_token=${key}`;  
      const r = await fetch(url);  
      const data = await r.json();  
      return res.json(data);  
    } else {  
      const key = process.env.GOOGLE_MAPS_API_KEY;  
      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&key=${key}`;  
      const r = await fetch(url);  
      const data = await r.json();  
      return res.json(data);  
    }  
  });  
  
  return router;  
}  
