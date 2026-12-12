import { prisma } from '../lib/prisma';
import { AttemptMode, AttemptStatus } from '@prisma/client';

export const progressRepository = {
  getSummaryByCourse: async (userId: string, courseId?: string) => {
    const attempts = await prisma.attempt.findMany({
      where: {
        userId,
        mode: AttemptMode.EXAM,
        status: AttemptStatus.DONE,
        ...(courseId && { paper: { courseId } }),
      },
      include: { paper: { select: { year: true, totalMarks: true, courseId: true } } },
      orderBy: { submittedAt: 'asc' },
    });

    if (!attempts.length) return null;

    const scores = attempts.map((a) => ({
      year: a.paper.year,
      score: a.score ?? 0,
      percentage: a.percentage ?? 0,
      submittedAt: a.submittedAt,
    }));

    const averagePercentage =
      scores.reduce((acc, s) => acc + s.percentage, 0) / scores.length;

    // Group average by year
    const byYear: Record<number, number[]> = {};
    scores.forEach((s) => {
      if (!byYear[s.year]) byYear[s.year] = [];
      byYear[s.year].push(s.percentage);
    });

    const averageByYear = Object.entries(byYear).map(([year, pcts]) => ({
      year: Number(year),
      average: pcts.reduce((a, b) => a + b, 0) / pcts.length,
    }));

    return { scores, averagePercentage, averageByYear, total: attempts.length };
  },
};
