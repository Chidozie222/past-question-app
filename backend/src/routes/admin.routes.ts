import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { Role } from '@prisma/client';

export const adminRoutes = Router();

adminRoutes.use(authenticate, requireRole(Role.ADMIN) as any);

// Courses
adminRoutes.post('/courses', adminController.createCourse);

// Papers
adminRoutes.post('/papers', adminController.createPaper);

// Questions
adminRoutes.post('/questions', adminController.createQuestion);
adminRoutes.post('/questions/import', adminController.importQuestions);
adminRoutes.put('/questions/:id', adminController.updateQuestion);
adminRoutes.delete('/questions/:id', adminController.deleteQuestion);

// Resources
adminRoutes.post('/resources', adminController.createResource);
adminRoutes.delete('/resources/:id', adminController.deleteResource);

// Cloudinary upload signature
adminRoutes.post('/uploads/sign', adminController.signUpload);
