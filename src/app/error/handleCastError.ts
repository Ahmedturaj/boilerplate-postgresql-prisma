import { TErrorSources, TGenericErrorResponse } from '../interface';

// Handles Prisma invalid UUID / type errors (P2023, P2025)
const handlePrismaNotFound = (err: any): TGenericErrorResponse => {
  const errorSources: TErrorSources = [
    {
      path: '',
      message: err?.meta?.cause || 'Record not found',
    },
  ];

  return {
    statusCode: 404,
    message: 'Not Found',
    errorSources,
  };
};

export default handlePrismaNotFound;
