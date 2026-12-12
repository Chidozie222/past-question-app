import { AppError } from '../middleware/error.middleware';
import { courseRepository } from '../repositories/course.repository';

export const courseService = {
  getAllCourses: () => courseRepository.findAll(),

  getCourseById: async (id: string) => {
    const course = await courseRepository.findById(id);
    if (!course) throw new AppError(404, 'Course not found');
    return course;
  },

  createCourse: async (code: string, title: string) => {
    const existing = await courseRepository.findByCode(code);
    if (existing) throw new AppError(409, 'Course code already exists');
    return courseRepository.create({ code, title });
  },

  updateCourse: async (id: string, data: Partial<{ code: string; title: string }>) => {
    const course = await courseRepository.findById(id);
    if (!course) throw new AppError(404, 'Course not found');
    return courseRepository.update(id, data);
  },

  deleteCourse: async (id: string) => {
    const course = await courseRepository.findById(id);
    if (!course) throw new AppError(404, 'Course not found');
    return courseRepository.delete(id);
  },
};
