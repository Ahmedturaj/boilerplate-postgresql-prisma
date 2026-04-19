import { Prisma } from '@prisma/client';
import AppError from '../../error/appError';
import { fileUploader } from '../../helper/fileUploder';
import pagination, { IOption } from '../../helper/pagenation';
import { IUser } from './user.interface';
import { userRepository } from './user.repository';

const createUser = async (payload: IUser) => {
  const result = await userRepository.createUser(payload);
  if (!result) throw new AppError(400, 'Failed to create user');
  return result;
};

const getAllUser = async (params: any, options: IOption) => {
  const { page, limit, skip, sortBy, sortOrder } = pagination(options);
  const { searchTerm, ...filterData } = params;

  const andConditions: Prisma.UserWhereInput[] = [];
  const userSearchableFields = ['firstName', 'lastName', 'email'];

  if (searchTerm) {
    andConditions.push({
      OR: userSearchableFields.map((field) => ({
        [field]: {
          contains: searchTerm,
          mode: 'insensitive' as Prisma.QueryMode,
        },
      })),
    });
  }

  if (Object.keys(filterData).length) {
    andConditions.push({
      AND: Object.entries(filterData).map(([field, value]) => ({
        [field]: value,
      })),
    });
  }

  const whereCondition: Prisma.UserWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const result = await userRepository.findUsers(
    whereCondition,
    skip,
    limit,
    { [sortBy]: sortOrder },
  );

  if (!result) throw new AppError(404, 'Users not found');

  const total = await userRepository.countUsers(whereCondition);

  return {
    data: result,
    meta: { total, page, limit },
  };
};

const getUserById = async (id: string) => {
  const result = await userRepository.findUserById(id);
  if (!result) throw new AppError(404, 'User not found');
  return result;
};

const updateUserById = async (
  id: string,
  payload: Partial<IUser>,
  file?: Express.Multer.File,
) => {
  const user = await userRepository.findUserById(id);
  if (!user) throw new AppError(404, 'User not found');

  if (file) {
    const uploadProfile = await fileUploader.uploadToCloudinary(file);
    if (!uploadProfile?.url) throw new AppError(400, 'Failed to upload profile image');
    payload.profileImage = uploadProfile.url;
  }

  const result = await userRepository.updateUser(id, payload);
  if (!result) throw new AppError(404, 'User not found');
  return result;
};

const deleteUserById = async (id: string) => {
  const result = await userRepository.deleteUser(id);
  if (!result) throw new AppError(404, 'User not found');
  return result;
};

const profile = async (id: string) => {
  const result = await userRepository.findUserById(id);
  if (!result) throw new AppError(404, 'User not found');
  return result;
};

export const userService = {
  createUser,
  getAllUser,
  getUserById,
  updateUserById,
  deleteUserById,
  profile,
};
