import { Router } from 'express';
import { attemptController } from '../controllers/attempt.controller';
import { authenticate } from '../middleware/auth.middleware';

export const attemptRoutes = Router();

attemptRoutes.use(authenticate);

attemptRoutes.post('/', attemptController.start as any);
attemptRoutes.get('/me', attemptController.getMyAttempts as any);
attemptRoutes.get('/:id', attemptController.getStatus as any);
attemptRoutes.get('/:id/questions', attemptController.getQuestions as any);
attemptRoutes.post('/:id/check', attemptController.checkAnswer as any);
attemptRoutes.post('/:id/answers', attemptController.saveAnswer as any);
attemptRoutes.post('/:id/submit', attemptController.submit as any);
attemptRoutes.get('/:id/result', attemptController.getResult as any);
