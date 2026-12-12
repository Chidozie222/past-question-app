import { Role, QuestionType, AttemptMode, AttemptStatus, ResourceType } from '@prisma/client';
import { Request } from 'express';

// ─── Re-export Prisma enums for convenience ─────────────────
export { Role, QuestionType, AttemptMode, AttemptStatus, ResourceType };

// ─── Extend Express Request to carry the authenticated user ─
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: Role;
  };
}

// ─── Generic API response shape ─────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

// ─── Token payloads ─────────────────────────────────────────
export interface AccessTokenPayload {
  userId: string;
  role: Role;
}

export interface RefreshTokenPayload {
  userId: string;
}
