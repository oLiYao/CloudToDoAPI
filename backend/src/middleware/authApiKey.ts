import type { NextFunction, Request, Response } from 'express'

import { unauthorized } from '../utils/errors'

export function authApiKeyMiddleware(req: Request, _res: Response, next: NextFunction) {
  const expected = process.env.API_KEY
  if (!expected) {
    return next(unauthorized('API key is not configured on server'))
  }

  const provided = req.header('x-api-key')
  if (!provided || provided !== expected) {
    return next(unauthorized())
  }

  next()
}
