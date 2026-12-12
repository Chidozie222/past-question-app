import { Router } from 'express';
import { paperController } from '../controllers/paper.controller';
import { authenticate } from '../middleware/auth.middleware';

export const paperRoutes = Router();

paperRoutes.use(authenticate);

paperRoutes.get('/:id', paperController.getById);
