import { prisma } from '../lib/prisma';
import { Role } from '@prisma/client';

export const userRepository = {
  findById: (id: string) =>
    prisma.user.findUnique({ where: { id } }),

  findByEmail: (email: string) =>
    prisma.user.findUnique({ where: { email } }),

  create: (data: { name: string; email: string; password: string; role?: Role }) =>
    prisma.user.create({ data }),

  updateRefreshToken: (id: string, refreshToken: string | null) =>
    prisma.user.update({ where: { id }, data: { refreshToken } }),

  updatePassword: (id: string, password: string) =>
    prisma.user.update({ where: { id }, data: { password, refreshToken: null } }),

  setResetToken: (id: string, resetToken: string, resetTokenExpiry: Date) =>
    prisma.user.update({ where: { id }, data: { resetToken, resetTokenExpiry } }),

  findByResetToken: (resetToken: string) =>
    prisma.user.findFirst({ where: { resetToken, resetTokenExpiry: { gt: new Date() } } }),

  clearResetToken: (id: string) =>
    prisma.user.update({ where: { id }, data: { resetToken: null, resetTokenExpiry: null } }),

  updateName: (id: string, name: string) =>
    prisma.user.update({ where: { id }, data: { name } }),
};
