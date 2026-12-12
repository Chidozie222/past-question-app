import { prisma } from '../lib/prisma';
import { AttemptMode, AttemptStatus } from '@prisma/client';

export const attemptRepository = {
  findById: (id: string) =>
    prisma.attempt.findUnique({
      where: { id },
      include: { paper: true },
    }),

  findByUser: (userId: string, filters?: { courseId?: string; year?: number }) =>
    prisma.attempt.findMany({
      where: {
        userId,
        mode: AttemptMode.EXAM,
        ...(filters?.courseId && { paper: { courseId: filters.courseId } }),
        ...(filters?.year && { paper: { year: filters.year } }),
      },
      include: { paper: { include: { course: true } } },
      orderBy: { createdAt: 'desc' },
    }),

  create: (data: {
    userId: string;
    paperId: string;
    mode: AttemptMode;
    endTime?: Date;
  }) =>
    prisma.attempt.create({ data }),

  updateStatus: (id: string, status: AttemptStatus) =>
    prisma.attempt.update({ where: { id }, data: { status } }),

  submitAttempt: (id: string, score: number, percentage: number) =>
    prisma.attempt.update({
      where: { id },
      data: { status: AttemptStatus.DONE, submittedAt: new Date(), score, percentage },
    }),

  markAsMarking: (id: string) =>
    prisma.attempt.update({
      where: { id },
      data: { status: AttemptStatus.MARKING, submittedAt: new Date() },
    }),

  findExpiredActive: () =>
    prisma.attempt.findMany({
      where: { status: AttemptStatus.ACTIVE, mode: AttemptMode.EXAM, endTime: { lt: new Date() } },
    }),
};
