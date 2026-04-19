import { Role } from '@prisma/client';

export interface IUser {
  id?: string;
  firstName: string;
  lastName?: string;
  email: string;
  password: string;
  role: Role;
  profileImage?: string;
  bio?: string;
  phone?: string;
  location?: string;
  otp?: string;
  otpExpiry?: Date;
  verified?: boolean;
  stripeAccountId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}
