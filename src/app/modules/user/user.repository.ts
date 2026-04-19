import { Prisma } from '@prisma/client';
import prisma from '../../config/prisma';
import { IUser } from './user.interface';
import bcrypt from 'bcryptjs';
import config from '../../config';

const createUser = async (payload: IUser) => {
  const hashedPassword = await bcrypt.hash(
    payload.password,
    Number(config.bcryptSaltRounds) || 10,
  );

  return prisma.user.create({
    data: {
      ...payload,
      password: hashedPassword,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      profileImage: true,
      bio: true,
      location: true,
      phone: true,
      verified: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

const findUserByEmail = async (email: string) => {
  return prisma.user.findUnique({ where: { email } });
};

const findUserById = async (id: string) => {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      profileImage: true,
      bio: true,
      location: true,
      phone: true,
      verified: true,
      stripeAccountId: true,
      createdAt: true,
      updatedAt: true,
      // password intentionally omitted
    },
  });
};

const findUsers = async (
  where: Prisma.UserWhereInput,
  skip: number,
  take: number,
  orderBy: Prisma.UserOrderByWithRelationInput,
) => {
  return prisma.user.findMany({
    where,
    skip,
    take,
    orderBy,
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      profileImage: true,
      bio: true,
      location: true,
      phone: true,
      verified: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

const countUsers = async (where: Prisma.UserWhereInput) => {
  return prisma.user.count({ where });
};

const updateUser = async (id: string, payload: Partial<IUser>) => {
  // If password is being updated, hash it first
  if (payload.password) {
    payload.password = await bcrypt.hash(
      payload.password,
      Number(config.bcryptSaltRounds) || 10,
    );
  }

  // Remove undefined values so Prisma doesn't try to set them null
  const data = Object.fromEntries(
    Object.entries(payload).filter(([, v]) => v !== undefined),
  );

  return prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      profileImage: true,
      bio: true,
      location: true,
      phone: true,
      verified: true,
      stripeAccountId: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

const deleteUser = async (id: string) => {
  return prisma.user.delete({ where: { id } });
};

export const userRepository = {
  createUser,
  findUserByEmail,
  findUserById,
  findUsers,
  countUsers,
  updateUser,
  deleteUser,
};
