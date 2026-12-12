import { prisma } from '../lib/prisma';
import { QuestionType } from '@prisma/client';

export type CreateQuestionInput = {
  paperId: string;
  type: QuestionType;
  text: string;
  options?: string[];
  correctOption?: string;
  explanation?: string;
  modelAnswer?: string;
  marks: number;
  order: number;
};

export const questionRepository = {
  findByPaper: (paperId: string) =>
    prisma.question.findMany({
      where: { paperId },
      orderBy: { order: 'asc' },
    }),

  findById: (id: string) =>
    prisma.question.findUnique({ where: { id } }),

  create: (data: CreateQuestionInput) =>
    prisma.question.create({ data }),

  createMany: (data: CreateQuestionInput[]) =>
    prisma.question.createMany({ data }),

  update: (id: string, data: Partial<CreateQuestionInput>) =>
    prisma.question.update({ where: { id }, data }),

  delete: (id: string) =>
    prisma.question.delete({ where: { id } }),
};
