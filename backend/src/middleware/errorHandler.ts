import type { NextFunction, Request, Response } from 'express'
import type { ZodError } from 'zod'

import { AppError, fromZodError, internalError } from '../utils/errors'

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  let appErr: AppError

  if (err instanceof AppError) {
    appErr = err
  } else if (isZodError(err)) {
    appErr = fromZodError(err)
  } else {
    appErr = internalError()
  }

  const requestId = req.requestId
  res.status(appErr.statusCode).json({
    code: appErr.code,
    message: appErr.message,
    details: appErr.details,
    requestId,
  })
}

function isZodError(err: unknown): err is ZodError {
  return !!err && typeof err === 'object' && 'issues' in err
}
