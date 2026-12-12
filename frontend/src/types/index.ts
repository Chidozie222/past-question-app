// ─── API Response wrapper ────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

// ─── Auth ────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'ADMIN';
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// ─── Course / Paper / Question ───────────────────────────────
export interface Course {
  id: string;
  code: string;
  title: string;
  _count?: { papers: number };
}

export interface Paper {
  id: string;
  courseId: string;
  year: number;
  duration: number;
  totalMarks: number;
  _count?: { questions: number };
}

export type QuestionType = 'OBJECTIVE' | 'THEORY';

export interface Question {
  id: string;
  paperId: string;
  type: QuestionType;
  text: string;
  options: string[];
  correctOption?: string;
  explanation?: string;
  modelAnswer?: string;
  marks: number;
  order: number;
}

// ─── Attempts ────────────────────────────────────────────────
export type AttemptMode = 'STUDY' | 'EXAM';
export type AttemptStatus = 'ACTIVE' | 'MARKING' | 'DONE';

export interface Attempt {
  id: string;
  userId: string;
  paperId: string;
  mode: AttemptMode;
  status: AttemptStatus;
  startTime: string;
  endTime?: string;
  score?: number;
  percentage?: number;
}

export interface AttemptResult {
  score: number;
  percentage: number;
  totalMarks: number;
  answers: AnswerResult[];
}

export interface AnswerResult {
  questionId: string;
  questionText: string;
  type: QuestionType;
  correctOption?: string;
  modelAnswer?: string;
  selectedOption?: string;
  theoryAnswer?: string;
  isCorrect?: boolean;
  marksAwarded: number;
  maxMarks: number;
  aiFeedback?: string;
}

// ─── Resources ───────────────────────────────────────────────
export type ResourceType = 'PDF' | 'VIDEO' | 'AUDIO';

export interface Resource {
  id: string;
  courseId: string;
  title: string;
  type: ResourceType;
  url: string;
  course: { code: string; title: string };
}

// ─── Progress ────────────────────────────────────────────────
export interface ProgressSummary {
  total: number;
  averagePercentage: number;
  scores: { year: number; score: number; percentage: number; submittedAt: string }[];
  averageByYear: { year: number; average: number }[];
}
