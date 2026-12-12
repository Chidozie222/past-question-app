import { Request, Response, NextFunction } from 'express';
import { ResourceType } from '@prisma/client';
import { resourceService } from '../services/resource.service';

export const resourceController = {
  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { courseId, type, q } = req.query;
      const resources = await resourceService.getAll({
        courseId: courseId as string | undefined,
        type: type as ResourceType | undefined,
        q: q as string | undefined,
      });
      res.json({ success: true, data: resources });
    } catch (err) { next(err); }
  },

  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resource = await resourceService.getById(req.params.id);
      res.json({ success: true, data: resource });
    } catch (err) { next(err); }
  },
};
