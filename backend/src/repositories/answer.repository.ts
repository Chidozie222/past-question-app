import { prisma } from '../lib/prisma';

export const answerRepository = {
  findByAttempt: (attemptId: string) =>
    prisma.answer.findMany({
      where: { attemptId },
      include: { question: true },
    }),

  findByAttemptAndQuestion: (attemptId: string, questionId: string) =>
    prisma.answer.findUnique({ where: { attemptId_questionId: { attemptId, questionId } } }),

  upsert: (data: {
    attemptId: string;
    questionId: string;
    selectedOption?: string;
    theoryAnswer?: string;
  }) =>
    prisma.answer.upsert({
      where: { attemptId_questionId: { attemptId: data.attemptId, questionId: data.questionId } },
      create: data,
      update: {
        selectedOption: data.selectedOption,
        theoryAnswer: data.theoryAnswer,
      },
    }),

  updateResult: (id: string, data: {
    isCorrect?: boolean;
    marksAwarded: number;
    aiFeedback?: string;
  }) =>
    prisma.answer.update({ where: { id }, data }),

  updateManyResults: (updates: Array<{
    id: string;
    isCorrect?: boolean;
    marksAwarded: number;
    aiFeedback?: string;
  }>) =>
    prisma.$transaction(
      updates.map((u) =>
        prisma.answer.update({ where: { id: u.id }, data: u })
      )
    ),
};
