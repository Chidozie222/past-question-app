import { prisma } from '../lib/prisma';
import { ResourceType } from '@prisma/client';

export const resourceRepository = {
  findAll: (filters?: { courseId?: string; type?: ResourceType; q?: string }) =>
    prisma.resource.findMany({
      where: {
        ...(filters?.courseId && { courseId: filters.courseId }),
        ...(filters?.type && { type: filters.type }),
        ...(filters?.q && { title: { contains: filters.q, mode: 'insensitive' } }),
      },
      include: { course: { select: { code: true, title: true } } },
      orderBy: { createdAt: 'desc' },
    }),

  findById: (id: string) =>
    prisma.resource.findUnique({
      where: { id },
      include: { course: { select: { code: true, title: true } } },
    }),

  create: (data: { courseId: string; title: string; type: ResourceType; url: string }) =>
    prisma.resource.create({ data }),

  delete: (id: string) =>
    prisma.resource.delete({ where: { id } }),
};
