import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { userService } from '../services/user.service';
import { AuthenticatedRequest } from '../types';

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

const updateNameSchema = z.object({ name: z.string().min(2) });

export const userController = {
  getMe: async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const user = await userService.getMe(req.user!.id);
      res.json({ success: true, data: user });
    } catch (err) { next(err); }
  },

  updateMe: async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { name } = updateNameSchema.parse(req.body);
      const user = await userService.updateName(req.user!.id, name);
      res.json({ success: true, data: user });
    } catch (err) { next(err); }
  },

  changePassword: async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
      await userService.changePassword(req.user!.id, currentPassword, newPassword);
      res.json({ success: true, message: 'Password changed' });
    } catch (err) { next(err); }
  },
};
