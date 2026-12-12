import { Request, Response, NextFunction } from 'express';
import { courseService } from '../services/course.service';
import { paperService } from '../services/paper.service';

export const courseController = {
  getAll: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const courses = await courseService.getAllCourses();
      res.json({ success: true, data: courses });
    } catch (err) { next(err); }
  },

  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const course = await courseService.getCourseById(req.params.id);
      res.json({ success: true, data: course });
    } catch (err) { next(err); }
  },

  getPapers: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const papers = await paperService.getPapersByCourse(req.params.id);
      res.json({ success: true, data: papers });
    } catch (err) { next(err); }
  },
};
