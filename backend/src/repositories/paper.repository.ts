import { prisma } from '../lib/prisma';

export const paperRepository = {
  findByCourse: (courseId: string) =>
    prisma.paper.findMany({
      where: { courseId },
      orderBy: { year: 'desc' },
      include: { _count: { select: { questions: true } } },
    }),

  findById: (id: string) =>
    prisma.paper.findUnique({
      where: { id },
      include: { _count: { select: { questions: true } } },
    }),

  create: (data: { courseId: string; year: number; duration: number; totalMarks: number }) =>
    prisma.paper.create({ data }),

  update: (id: string, data: Partial<{ year: number; duration: number; totalMarks: number }>) =>
    prisma.paper.update({ where: { id }, data }),

  delete: (id: string) =>
    prisma.paper.delete({ where: { id } }),
};
