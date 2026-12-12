import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';

export const userRoutes = Router();

userRoutes.use(authenticate);

userRoutes.get('/me', userController.getMe as any);
userRoutes.patch('/me', userController.updateMe as any);
userRoutes.patch('/me/password', userController.changePassword as any);
