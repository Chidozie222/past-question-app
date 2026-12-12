import { progressRepository } from '../repositories/progress.repository';

export const progressService = {
  getSummary: async (userId: string, courseId?: string) => {
    return progressRepository.getSummaryByCourse(userId, courseId);
  },
};
