import { TErrorSources, TGenericErrorResponse } from '../interface';

// Handles Prisma unique constraint violation (P2002)
const handleDuplicateError = (err: any): TGenericErrorResponse => {
  const field = err?.meta?.target?.[0] || 'field';
  const errorSources: TErrorSources = [
    {
      path: field,
      message: `${field} already exists`,
    },
  ];

  return {
    statusCode: 400,
    message: 'Duplicate Entry',
    errorSources,
  };
};

export default handleDuplicateError;
