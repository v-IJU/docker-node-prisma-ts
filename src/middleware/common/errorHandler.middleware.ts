import { NextFunction, Request, Response } from 'express';

const isProduction = process.env.NODE_ENV === 'production';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(`Error: ${err.status || 500} - ${err.message}`, err.stack);

  const statusCode = err.statusCode || 500;
  const message = isProduction && statusCode === 500 ? 'Internal Server Error' : err.message;

  res.status(statusCode).json({
    success: false,
    message,
  });
};
