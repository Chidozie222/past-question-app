import jwt from 'jsonwebtoken';
import { AccessTokenPayload, RefreshTokenPayload, Role } from '../types';

export const signAccessToken = (userId: string, role: Role): string =>
  jwt.sign({ userId, role } as AccessTokenPayload, process.env.JWT_ACCESS_SECRET!, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  } as jwt.SignOptions);

export const signRefreshToken = (userId: string): string =>
  jwt.sign({ userId } as RefreshTokenPayload, process.env.JWT_REFRESH_SECRET!, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  } as jwt.SignOptions);

export const verifyRefreshToken = (token: string): RefreshTokenPayload =>
  jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as RefreshTokenPayload;
