import { Router } from 'express';
import { resourceController } from '../controllers/resource.controller';
import { authenticate } from '../middleware/auth.middleware';

export const resourceRoutes = Router();

resourceRoutes.use(authenticate);

resourceRoutes.get('/', resourceController.getAll);
resourceRoutes.get('/:id', resourceController.getById);
