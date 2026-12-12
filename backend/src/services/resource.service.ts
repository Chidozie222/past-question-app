import { ResourceType } from '@prisma/client';
import { AppError } from '../middleware/error.middleware';
import { resourceRepository } from '../repositories/resource.repository';

export const resourceService = {
  getAll: (filters?: { courseId?: string; type?: ResourceType; q?: string }) =>
    resourceRepository.findAll(filters),

  getById: async (id: string) => {
    const resource = await resourceRepository.findById(id);
    if (!resource) throw new AppError(404, 'Resource not found');
    return resource;
  },

  create: (data: { courseId: string; title: string; type: ResourceType; url: string }) =>
    resourceRepository.create(data),

  delete: async (id: string) => {
    const resource = await resourceRepository.findById(id);
    if (!resource) throw new AppError(404, 'Resource not found');
    return resourceRepository.delete(id);
  },
};
