import { Router } from 'express';
import { courseController } from '../controllers/course.controller';
import { authenticate } from '../middleware/auth.middleware';

export const courseRoutes = Router();

courseRoutes.use(authenticate);

courseRoutes.get('/', courseController.getAll);
courseRoutes.get('/:id', courseController.getById);
courseRoutes.get('/:id/papers', courseController.getPapers);
