import { prisma } from '../lib/prisma';

export const courseRepository = {
  findAll: () =>
    prisma.course.findMany({
      orderBy: { code: 'asc' },
      include: { _count: { select: { papers: true } } },
    }),

  findById: (id: string) =>
    prisma.course.findUnique({ where: { id } }),

  findByCode: (code: string) =>
    prisma.course.findUnique({ where: { code } }),

  create: (data: { code: string; title: string }) =>
    prisma.course.create({ data }),

  update: (id: string, data: Partial<{ code: string; title: string }>) =>
    prisma.course.update({ where: { id }, data }),

  delete: (id: string) =>
    prisma.course.delete({ where: { id } }),
};
