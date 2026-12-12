import { Request, Response, NextFunction } from 'express';
import { paperService } from '../services/paper.service';

export const paperController = {
  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const paper = await paperService.getPaperById(req.params.id);
      res.json({ success: true, data: paper });
    } catch (err) { next(err); }
  },
};
