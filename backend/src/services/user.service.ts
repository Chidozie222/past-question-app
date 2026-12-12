import bcrypt from 'bcryptjs';
import { AppError } from '../middleware/error.middleware';
import { userRepository } from '../repositories/user.repository';

export const userService = {
  getMe: async (userId: string) => {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError(404, 'User not found');
    const { password, refreshToken, resetToken, resetTokenExpiry, ...safe } = user;
    return safe;
  },

  updateName: async (userId: string, name: string) => {
    return userRepository.updateName(userId, name);
  },

  changePassword: async (userId: string, currentPassword: string, newPassword: string) => {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError(404, 'User not found');

    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) throw new AppError(400, 'Current password is incorrect');

    const hashed = await bcrypt.hash(newPassword, 12);
    await userRepository.updatePassword(userId, hashed);
  },
};
