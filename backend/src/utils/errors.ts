import { ZodError } from 'zod'

export type ErrorDetail = {
  field?: string
  message: string
}

export type ErrorResponseBody = {
  code: string
  message: string
  details?: ErrorDetail[]
  requestId?: string
}

export class AppError extends Error {
  public readonly statusCode: number
  public readonly code: string
  public readonly details?: ErrorDetail[]

  constructor(opts: {
    statusCode: number
    code: string
    message: string
    details?: ErrorDetail[]
  }) {
    super(opts.message)
    this.statusCode = opts.statusCode
    this.code = opts.code
    this.details = opts.details
  }
}

export function unauthorized(message = 'Invalid API key'): AppError {
  return new AppError({ statusCode: 401, code: 'UNAUTHORIZED', message })
}

export function notFound(message = 'Not found'): AppError {
  return new AppError({ statusCode: 404, code: 'NOT_FOUND', message })
}

export function validationError(message: string, details?: ErrorDetail[]): AppError {
  return new AppError({ statusCode: 400, code: 'VALIDATION_ERROR', message, details })
}

export function internalError(): AppError {
  return new AppError({ statusCode: 500, code: 'INTERNAL_ERROR', message: 'Internal server error' })
}

export function fromZodError(err: ZodError, message = 'Invalid request'): AppError {
  const details: ErrorDetail[] = err.issues.map((i) => ({
    field: i.path.length ? i.path.join('.') : undefined,
    message: i.message,
  }))
  return validationError(message, details)
}
