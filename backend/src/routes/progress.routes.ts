import { Router } from 'express';
import { progressController } from '../controllers/progress.controller';
import { authenticate } from '../middleware/auth.middleware';

export const progressRoutes = Router();

progressRoutes.use(authenticate);

progressRoutes.get('/summary', progressController.getSummary as any);
