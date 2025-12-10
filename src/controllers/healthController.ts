import { Request, Response } from 'express';

export const getHealth = (req: Request, res: Response) => {
  res.json({ status: 'Sever is healthy In Jenkins', timestamp: new Date().toISOString() });
};
