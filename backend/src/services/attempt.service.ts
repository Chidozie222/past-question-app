import { AttemptMode, AttemptStatus, QuestionType } from '@prisma/client';
import { AppError } from '../middleware/error.middleware';
import { attemptRepository } from '../repositories/attempt.repository';
import { answerRepository } from '../repositories/answer.repository';
import { questionRepository } from '../repositories/question.repository';
import { paperRepository } from '../repositories/paper.repository';

// Placeholder AI marking — replace with actual Groq/Gemini call
async function markTheoryWithAI(
  question: string,
  modelAnswer: string,
  studentAnswer: string,
  maxMarks: number,
): Promise<{ marks: number; feedback: string }> {
  // TODO: integrate Groq or Gemini here
  return { marks: 0, feedback: 'AI marking not yet configured.' };
}

export const attemptService = {
  startAttempt: async (userId: string, paperId: string, mode: AttemptMode) => {
    const paper = await paperRepository.findById(paperId);
    if (!paper) throw new AppError(404, 'Paper not found');

    let endTime: Date | undefined;
    if (mode === AttemptMode.EXAM) {
      endTime = new Date(Date.now() + paper.duration * 60 * 1000);
    }

    const attempt = await attemptRepository.create({ userId, paperId, mode, endTime });
    return { attemptId: attempt.id, endTime };
  },

  getQuestions: async (attemptId: string, userId: string) => {
    const attempt = await attemptRepository.findById(attemptId);
    if (!attempt || attempt.userId !== userId) throw new AppError(404, 'Attempt not found');

    const questions = await questionRepository.findByPaper(attempt.paperId);

    // In EXAM mode, strip correct answers and explanations
    if (attempt.mode === AttemptMode.EXAM) {
      return questions.map(({ correctOption, explanation, modelAnswer, ...q }) => q);
    }

    return questions;
  },

  checkAnswer: async (attemptId: string, userId: string, questionId: string, answer: string) => {
    const attempt = await attemptRepository.findById(attemptId);
    if (!attempt || attempt.userId !== userId) throw new AppError(404, 'Attempt not found');
    if (attempt.mode !== AttemptMode.STUDY) throw new AppError(400, 'Check only available in study mode');

    const question = await questionRepository.findById(questionId);
    if (!question) throw new AppError(404, 'Question not found');

    if (question.type === QuestionType.OBJECTIVE) {
      const isCorrect = answer.trim().toUpperCase() === question.correctOption?.toUpperCase();
      return { isCorrect, correctOption: question.correctOption, explanation: question.explanation };
    }

    // Theory: return model answer + AI feedback
    const ai = await markTheoryWithAI(question.text, question.modelAnswer ?? '', answer, question.marks);
    return { modelAnswer: question.modelAnswer, aiFeedback: ai.feedback };
  },

  saveAnswer: async (attemptId: string, userId: string, questionId: string, answer: string) => {
    const attempt = await attemptRepository.findById(attemptId);
    if (!attempt || attempt.userId !== userId) throw new AppError(404, 'Attempt not found');
    if (attempt.mode !== AttemptMode.EXAM) throw new AppError(400, 'Save answers only in exam mode');
    if (attempt.status !== AttemptStatus.ACTIVE) throw new AppError(400, 'Attempt is no longer active');
    if (attempt.endTime && attempt.endTime < new Date()) throw new AppError(400, 'Exam time has expired');

    const question = await questionRepository.findById(questionId);
    if (!question) throw new AppError(404, 'Question not found');

    const data =
      question.type === QuestionType.OBJECTIVE
        ? { attemptId, questionId, selectedOption: answer }
        : { attemptId, questionId, theoryAnswer: answer };

    await answerRepository.upsert(data);
    return { saved: true };
  },

  submitAttempt: async (attemptId: string, userId: string) => {
    const attempt = await attemptRepository.findById(attemptId);
    if (!attempt || attempt.userId !== userId) throw new AppError(404, 'Attempt not found');
    if (attempt.status !== AttemptStatus.ACTIVE) throw new AppError(400, 'Attempt already submitted');

    await attemptRepository.markAsMarking(attemptId);

    // Mark in background (async, non-blocking)
    setImmediate(() => attemptService._gradeAttempt(attemptId));

    return { status: AttemptStatus.MARKING };
  },

  _gradeAttempt: async (attemptId: string) => {
    try {
      const attempt = await attemptRepository.findById(attemptId);
      if (!attempt) return;

      const answers = await answerRepository.findByAttempt(attemptId);
      const updates = [];
      let totalScore = 0;

      for (const answer of answers) {
        const q = answer.question;

        if (q.type === QuestionType.OBJECTIVE) {
          const isCorrect =
            !!answer.selectedOption &&
            answer.selectedOption.toUpperCase() === q.correctOption?.toUpperCase();
          const marksAwarded = isCorrect ? q.marks : 0;
          totalScore += marksAwarded;
          updates.push({ id: answer.id, isCorrect, marksAwarded });
        } else {
          if (!answer.theoryAnswer?.trim()) {
            updates.push({ id: answer.id, marksAwarded: 0, aiFeedback: 'No answer provided.' });
          } else {
            const ai = await markTheoryWithAI(q.text, q.modelAnswer ?? '', answer.theoryAnswer ?? '', q.marks);
            const capped = Math.min(ai.marks, q.marks);
            totalScore += capped;
            updates.push({ id: answer.id, marksAwarded: capped, aiFeedback: ai.feedback });
          }
        }
      }

      await answerRepository.updateManyResults(updates);

      const totalMarks = attempt.paper.totalMarks;
      const percentage = totalMarks > 0 ? (totalScore / totalMarks) * 100 : 0;
      await attemptRepository.submitAttempt(attemptId, totalScore, percentage);
    } catch (err) {
      console.error('Grading error for attempt', attemptId, err);
    }
  },

  getAttemptStatus: async (attemptId: string, userId: string) => {
    const attempt = await attemptRepository.findById(attemptId);
    if (!attempt || attempt.userId !== userId) throw new AppError(404, 'Attempt not found');

    // Auto-submit if exam time expired
    if (
      attempt.status === AttemptStatus.ACTIVE &&
      attempt.mode === AttemptMode.EXAM &&
      attempt.endTime &&
      attempt.endTime < new Date()
    ) {
      await attemptRepository.markAsMarking(attemptId);
      setImmediate(() => attemptService._gradeAttempt(attemptId));
      return { status: AttemptStatus.MARKING };
    }

    return { status: attempt.status };
  },

  getResult: async (attemptId: string, userId: string) => {
    const attempt = await attemptRepository.findById(attemptId);
    if (!attempt || attempt.userId !== userId) throw new AppError(404, 'Attempt not found');
    if (attempt.status !== AttemptStatus.DONE) throw new AppError(400, 'Result not ready yet');

    const answers = await answerRepository.findByAttempt(attemptId);

    return {
      score: attempt.score,
      percentage: attempt.percentage,
      totalMarks: attempt.paper.totalMarks,
      answers: answers.map((a) => ({
        questionId: a.questionId,
        questionText: a.question.text,
        type: a.question.type,
        correctOption: a.question.correctOption,
        modelAnswer: a.question.modelAnswer,
        selectedOption: a.selectedOption,
        theoryAnswer: a.theoryAnswer,
        isCorrect: a.isCorrect,
        marksAwarded: a.marksAwarded,
        maxMarks: a.question.marks,
        aiFeedback: a.aiFeedback,
      })),
    };
  },

  getUserAttempts: async (userId: string, courseId?: string, year?: number) =>
    attemptRepository.findByUser(userId, { courseId, year }),
};
