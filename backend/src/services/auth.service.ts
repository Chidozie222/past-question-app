import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { AppError } from '../middleware/error.middleware';
import { userRepository } from '../repositories/user.repository';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.utils';
import { sendPasswordResetEmail } from '../utils/email.utils';

export const authService = {
  register: async (name: string, email: string, password: string) => {
    const existing = await userRepository.findByEmail(email);
    if (existing) throw new AppError(409, 'Email already in use');

    const hashed = await bcrypt.hash(password, 12);
    const user = await userRepository.create({ name, email, password: hashed });

    const accessToken = signAccessToken(user.id, user.role);
    const refreshToken = signRefreshToken(user.id);
    await userRepository.updateRefreshToken(user.id, refreshToken);

    const { password: _, refreshToken: __, ...safeUser } = user;
    return { user: safeUser, accessToken, refreshToken };
  },

  login: async (email: string, password: string) => {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new AppError(401, 'Invalid email or password');

    const match = await bcrypt.compare(password, user.password);
    if (!match) throw new AppError(401, 'Invalid email or password');

    const accessToken = signAccessToken(user.id, user.role);
    const refreshToken = signRefreshToken(user.id);
    await userRepository.updateRefreshToken(user.id, refreshToken);

    const { password: _, refreshToken: __, ...safeUser } = user;
    return { user: safeUser, accessToken, refreshToken };
  },

  refresh: async (token: string) => {
    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch {
      throw new AppError(401, 'Invalid refresh token');
    }

    const user = await userRepository.findById(payload.userId);
    if (!user || user.refreshToken !== token) throw new AppError(401, 'Refresh token revoked');

    const accessToken = signAccessToken(user.id, user.role);
    const refreshToken = signRefreshToken(user.id);
    await userRepository.updateRefreshToken(user.id, refreshToken);

    return { accessToken, refreshToken };
  },

  logout: async (userId: string) => {
    await userRepository.updateRefreshToken(userId, null);
  },

  forgotPassword: async (email: string) => {
    const user = await userRepository.findByEmail(email);
    // Always return success to prevent email enumeration
    if (!user) return;

    const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit code
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    const hashed = crypto.createHash('sha256').update(code).digest('hex');

    await userRepository.setResetToken(user.id, hashed, expiry);
    await sendPasswordResetEmail(email, code);
  },

  resetPassword: async (code: string, newPassword: string) => {
    const hashed = crypto.createHash('sha256').update(code).digest('hex');
    const user = await userRepository.findByResetToken(hashed);
    if (!user) throw new AppError(400, 'Invalid or expired reset code');

    const hashedPw = await bcrypt.hash(newPassword, 12);
    await userRepository.updatePassword(user.id, hashedPw);
    await userRepository.clearResetToken(user.id);
  },
};
