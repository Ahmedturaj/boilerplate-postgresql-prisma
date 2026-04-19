import { TErrorSources, TGenericErrorResponse } from '../interface';

// Handles Prisma validation errors (P2000, P2006)
const handlePrismaValidationError = (err: any): TGenericErrorResponse => {
  const message = err?.message?.split('\n').pop()?.trim() || 'Validation Error';
  const errorSources: TErrorSources = [
    {
      path: '',
      message,
    },
  ];

  return {
    statusCode: 400,
    message: 'Validation Error',
    errorSources,
  };
};

export default handlePrismaValidationError;
