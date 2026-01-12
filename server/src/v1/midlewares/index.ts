import { NextFunction, Request, Response } from 'express';

export const requestLogger = (_req: Request, _res: Response, next: NextFunction) => {
  console.log(`[request] ${new Date().toISOString()} ${_req.method} ${_req.originalUrl}`);
  next();
};

