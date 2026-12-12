import { Response, NextFunction } from 'express';
import { progressService } from '../services/progress.service';
import { AuthenticatedRequest } from '../types';

export const progressController = {
  getSummary: async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { courseId } = req.query;
      const summary = await progressService.getSummary(req.user!.id, courseId as string | undefined);
      res.json({ success: true, data: summary });
    } catch (err) { next(err); }
  },
};
