import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AttemptMode } from '@prisma/client';
import { attemptService } from '../services/attempt.service';
import { AuthenticatedRequest } from '../types';

const startSchema = z.object({
  paperId: z.string(),
  mode: z.nativeEnum(AttemptMode),
});

const saveAnswerSchema = z.object({
  questionId: z.string(),
  answer: z.string(),
});

export const attemptController = {
  start: async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { paperId, mode } = startSchema.parse(req.body);
      const result = await attemptService.startAttempt(req.user!.id, paperId, mode);
      res.status(201).json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  getQuestions: async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const questions = await attemptService.getQuestions(req.params.id, req.user!.id);
      res.json({ success: true, data: questions });
    } catch (err) { next(err); }
  },

  checkAnswer: async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { questionId, answer } = saveAnswerSchema.parse(req.body);
      const result = await attemptService.checkAnswer(req.params.id, req.user!.id, questionId, answer);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  saveAnswer: async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { questionId, answer } = saveAnswerSchema.parse(req.body);
      const result = await attemptService.saveAnswer(req.params.id, req.user!.id, questionId, answer);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  submit: async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const result = await attemptService.submitAttempt(req.params.id, req.user!.id);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  getStatus: async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const result = await attemptService.getAttemptStatus(req.params.id, req.user!.id);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  getResult: async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const result = await attemptService.getResult(req.params.id, req.user!.id);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  getMyAttempts: async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { courseId, year } = req.query;
      const attempts = await attemptService.getUserAttempts(
        req.user!.id,
        courseId as string | undefined,
        year ? Number(year) : undefined,
      );
      res.json({ success: true, data: attempts });
    } catch (err) { next(err); }
  },
};
