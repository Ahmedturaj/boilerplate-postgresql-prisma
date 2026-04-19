/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-unused-vars */
import { JwtPayload, Secret } from 'jsonwebtoken';
import config from '../../config';
import AppError from '../../error/appError';
import { IUser } from '../user/user.interface';
import { userRepository } from '../user/user.repository';
import { jwtHelpers } from '../../helper/jwtHelpers';
import sendMailer from '../../helper/sendMailer';
import bcrypt from 'bcryptjs';
import createOtpTemplate from '../../utils/createOtpTemplate';

const registerUser = async (payload: Partial<IUser>) => {
  const exist = await userRepository.findUserByEmail(payload.email!);
  if (exist) throw new AppError(400, 'User already exists');

  const idx = Math.floor(Math.random() * 100);
  payload.profileImage = `https://avatar.iran.liara.run/public/${idx}.png`;

  const user = await userRepository.createUser(payload as IUser);
  return user;
};

const loginUser = async (payload: Partial<IUser>) => {
  const user = await userRepository.findUserByEmail(payload.email!);
  if (!user) throw new AppError(401, 'User not found');
  if (!payload.password) throw new AppError(400, 'Password is required');

  const isPasswordMatched = await bcrypt.compare(payload.password, user.password);
  if (!isPasswordMatched) throw new AppError(401, 'Password not matched');
  if (!user.verified) throw new AppError(403, 'Please verify your email first');

  const accessToken = jwtHelpers.genaretToken(
    { id: user.id, role: user.role, email: user.email },
    config.jwt.accessTokenSecret as Secret,
    config.jwt.accessTokenExpires,
  );

  const refreshToken = jwtHelpers.genaretToken(
    { id: user.id, role: user.role, email: user.email },
    config.jwt.refreshTokenSecret as Secret,
    config.jwt.refreshTokenExpires,
  );

  const { password, otp, otpExpiry, ...userWithoutPassword } = user;
  return { accessToken, refreshToken, user: userWithoutPassword };
};

const refreshToken = async (token: string) => {
  const varifiedToken = jwtHelpers.verifyToken(
    token,
    config.jwt.refreshTokenSecret as Secret,
  ) as JwtPayload;

  const user = await userRepository.findUserById(varifiedToken.id);
  if (!user) throw new AppError(401, 'User not found');

  const accessToken = jwtHelpers.genaretToken(
    { id: user.id, role: user.role, email: user.email },
    config.jwt.accessTokenSecret as Secret,
    config.jwt.accessTokenExpires,
  );

  return { accessToken, user };
};

const forgotPassword = async (email: string) => {
  const user = await userRepository.findUserByEmail(email);
  if (!user) throw new AppError(401, 'User not found');

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

  await userRepository.updateUser(user.id, { otp, otpExpiry });

  await sendMailer(
    user.email,
    user.firstName + ' ' + (user.lastName || ''),
    createOtpTemplate(otp, user.email, 'Your Company'),
  );

  return { message: 'OTP sent to your email' };
};

const verifyEmail = async (email: string, otp: string) => {
  const user = await userRepository.findUserByEmail(email);
  if (!user) throw new AppError(401, 'User not found');

  if (user.otp !== otp || !user.otpExpiry || user.otpExpiry < new Date()) {
    throw new AppError(400, 'Invalid or expired OTP');
  }

  await userRepository.updateUser(user.id, {
    verified: true,
    otp: undefined,
    otpExpiry: undefined,
  });

  return { message: 'Email verified successfully' };
};

const resetPassword = async (email: string, newPassword: string) => {
  const user = await userRepository.findUserByEmail(email);
  if (!user) throw new AppError(404, 'User not found');

  await userRepository.updateUser(user.id, {
    password: newPassword,
    otp: undefined,
    otpExpiry: undefined,
  });

  const accessToken = jwtHelpers.genaretToken(
    { id: user.id, role: user.role, email: user.email },
    config.jwt.accessTokenSecret as Secret,
    config.jwt.accessTokenExpires,
  );
  const refreshTokenVal = jwtHelpers.genaretToken(
    { id: user.id, role: user.role, email: user.email },
    config.jwt.refreshTokenSecret as Secret,
    config.jwt.refreshTokenExpires,
  );

  const updatedUser = await userRepository.findUserById(user.id);
  return { accessToken, refreshToken: refreshTokenVal, user: updatedUser };
};

const changePassword = async (
  userId: string,
  oldPassword: string,
  newPassword: string,
) => {
  const user = await userRepository.findUserByEmail(
    (await userRepository.findUserById(userId))?.email || '',
  );
  if (!user) throw new AppError(404, 'User not found');

  const isPasswordMatched = await bcrypt.compare(oldPassword, user.password);
  if (!isPasswordMatched) throw new AppError(400, 'Old password not matched');

  await userRepository.updateUser(userId, { password: newPassword });
  return { message: 'Password changed successfully' };
};

export const authService = {
  registerUser,
  loginUser,
  refreshToken,
  forgotPassword,
  verifyEmail,
  resetPassword,
  changePassword,
};
