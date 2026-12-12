import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authService } from '../services/auth.service';
import { AuthenticatedRequest } from '../types';

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({ refreshToken: z.string() });
const forgotSchema = z.object({ email: z.string().email() });
const resetSchema = z.object({ code: z.string().length(6), newPassword: z.string().min(6) });

export const authController = {
  register: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, email, password } = registerSchema.parse(req.body);
      const result = await authService.register(name, email, password);
      res.status(201).json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  login: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      const result = await authService.login(email, password);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  refresh: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = refreshSchema.parse(req.body);
      const result = await authService.refresh(refreshToken);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  logout: async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      await authService.logout(req.user!.id);
      res.json({ success: true, message: 'Logged out' });
    } catch (err) { next(err); }
  },

  forgotPassword: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email } = forgotSchema.parse(req.body);
      await authService.forgotPassword(email);
      res.json({ success: true, message: 'If that email exists, we sent a code.' });
    } catch (err) { next(err); }
  },

  resetPassword: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { code, newPassword } = resetSchema.parse(req.body);
      await authService.resetPassword(code, newPassword);
      res.json({ success: true, message: 'Password reset successful' });
    } catch (err) { next(err); }
  },
};
