import { randomUUID } from 'crypto'
import type { NextFunction, Request, Response } from 'express'

export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  const fromHeader = req.header('x-request-id')
  const requestId = fromHeader && fromHeader.trim().length ? fromHeader : randomUUID()
  req.requestId = requestId
  res.setHeader('x-request-id', requestId)
  next()
}
