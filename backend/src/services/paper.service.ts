import { AppError } from '../middleware/error.middleware';
import { paperRepository } from '../repositories/paper.repository';
import { courseRepository } from '../repositories/course.repository';

export const paperService = {
  getPapersByCourse: async (courseId: string) => {
    const course = await courseRepository.findById(courseId);
    if (!course) throw new AppError(404, 'Course not found');
    return paperRepository.findByCourse(courseId);
  },

  getPaperById: async (id: string) => {
    const paper = await paperRepository.findById(id);
    if (!paper) throw new AppError(404, 'Paper not found');
    return paper;
  },

  createPaper: async (data: { courseId: string; year: number; duration: number; totalMarks: number }) => {
    const course = await courseRepository.findById(data.courseId);
    if (!course) throw new AppError(404, 'Course not found');
    return paperRepository.create(data);
  },

  updatePaper: async (id: string, data: Partial<{ year: number; duration: number; totalMarks: number }>) => {
    const paper = await paperRepository.findById(id);
    if (!paper) throw new AppError(404, 'Paper not found');
    return paperRepository.update(id, data);
  },

  deletePaper: async (id: string) => {
    const paper = await paperRepository.findById(id);
    if (!paper) throw new AppError(404, 'Paper not found');
    return paperRepository.delete(id);
  },
};
