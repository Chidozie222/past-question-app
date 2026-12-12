import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { QuestionType, ResourceType } from '@prisma/client';
import { courseService } from '../services/course.service';
import { paperService } from '../services/paper.service';
import { questionRepository } from '../repositories/question.repository';
import { resourceService } from '../services/resource.service';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const courseSchema = z.object({ code: z.string(), title: z.string() });
const paperSchema = z.object({
  courseId: z.string(),
  year: z.number().int(),
  duration: z.number().int().positive(),
  totalMarks: z.number().int().positive(),
});
const questionSchema = z.object({
  paperId: z.string(),
  type: z.nativeEnum(QuestionType),
  text: z.string(),
  options: z.array(z.string()).optional(),
  correctOption: z.string().optional(),
  explanation: z.string().optional(),
  modelAnswer: z.string().optional(),
  marks: z.number().int().positive(),
  order: z.number().int(),
});
const resourceSchema = z.object({
  courseId: z.string(),
  title: z.string(),
  type: z.nativeEnum(ResourceType),
  url: z.string().url(),
});

export const adminController = {
  createCourse: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { code, title } = courseSchema.parse(req.body);
      const course = await courseService.createCourse(code, title);
      res.status(201).json({ success: true, data: course });
    } catch (err) { next(err); }
  },

  createPaper: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = paperSchema.parse(req.body);
      const paper = await paperService.createPaper(data);
      res.status(201).json({ success: true, data: paper });
    } catch (err) { next(err); }
  },

  createQuestion: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = questionSchema.parse(req.body);
      const question = await questionRepository.create(data);
      res.status(201).json({ success: true, data: question });
    } catch (err) { next(err); }
  },

  importQuestions: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const questions = z.array(questionSchema).parse(req.body);
      await questionRepository.createMany(questions);
      res.status(201).json({ success: true, message: `${questions.length} questions imported` });
    } catch (err) { next(err); }
  },

  updateQuestion: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = questionSchema.partial().parse(req.body);
      const question = await questionRepository.update(req.params.id, data);
      res.json({ success: true, data: question });
    } catch (err) { next(err); }
  },

  deleteQuestion: async (req: Request, res: Response, next: NextFunction) => {
    try {
      await questionRepository.delete(req.params.id);
      res.json({ success: true, message: 'Question deleted' });
    } catch (err) { next(err); }
  },

  createResource: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = resourceSchema.parse(req.body);
      const resource = await resourceService.create(data);
      res.status(201).json({ success: true, data: resource });
    } catch (err) { next(err); }
  },

  deleteResource: async (req: Request, res: Response, next: NextFunction) => {
    try {
      await resourceService.delete(req.params.id);
      res.json({ success: true, message: 'Resource deleted' });
    } catch (err) { next(err); }
  },

  signUpload: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const timestamp = Math.round(new Date().getTime() / 1000);
      const signature = cloudinary.utils.api_sign_request(
        { timestamp, folder: 'past-question-library' },
        process.env.CLOUDINARY_API_SECRET!,
      );
      res.json({
        success: true,
        data: {
          signature,
          timestamp,
          cloudName: process.env.CLOUDINARY_CLOUD_NAME,
          apiKey: process.env.CLOUDINARY_API_KEY,
        },
      });
    } catch (err) { next(err); }
  },
};
