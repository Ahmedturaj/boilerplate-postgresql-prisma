import z from 'zod';

const userSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().optional(),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['admin', 'user', 'contractor']).default('user'),
});

const updateUserSchema = userSchema.partial();

export const userValidation = {
  userSchema,
  updateUserSchema,
};
