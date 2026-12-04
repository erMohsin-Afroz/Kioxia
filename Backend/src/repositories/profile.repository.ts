
import { prisma } from "../config/database.js";

export const findProfileById = async (userId: string) => {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      mobile: true,
      email: true,
      age: true,
      dateOfBirth: true,
      gender: true,
      role: true,
      registrationStatus: true,
      emailVerifiedAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

export const updateProfileById = async (
  userId: string,
  data: {
    name?: string;
    email?: string;
    age?: number;
    dateOfBirth?: Date;
    gender?: string;
  },
) => {
  return prisma.user.update({
    where: { id: userId },
    data,
    select: {
      id: true,
      name: true,
      mobile: true,
      email: true,
      age: true,
      dateOfBirth: true,
      gender: true,
      role: true,
      registrationStatus: true,
      emailVerifiedAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};
