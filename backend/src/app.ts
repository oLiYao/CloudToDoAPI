import cors from 'cors'
import express from 'express'
import pinoHttp from 'pino-http'
import swaggerUi from 'swagger-ui-express'
import { parse as parseYaml } from 'yaml'
import type { Knex } from 'knex'

import { TaskController } from './controller/taskController'
import { authApiKeyMiddleware } from './middleware/authApiKey'
import { errorHandler } from './middleware/errorHandler'
import { requestIdMiddleware } from './middleware/requestId'
import { TaskRepositoryKnex } from './repository/taskRepository'
import { TaskService } from './service/taskService'
import { logger } from './logger'
import { readFileSync } from 'fs'
import { join } from 'path'

export function createApp(opts: { db: Knex }) {
  const app = express()

  app.disable('x-powered-by')

  app.use(express.json({ limit: '1mb' }))
  app.use(requestIdMiddleware)
  app.use(
    pinoHttp({
      logger,
      customProps: (req) => ({
        requestId: req.requestId,
      }),
    }),
  )

  app.use(
    cors({
      origin: parseCorsOrigins(process.env.CORS_ORIGINS),
      credentials: false,
      exposedHeaders: ['x-request-id'],
    }),
  )

  app.get('/health', async (_req, res, next) => {
    try {
      await opts.db.raw('select 1')
      res.status(200).json({ status: 'ok', db: 'ok' })
    } catch (e) {
      next(e)
    }
  })

  // Swagger UI (strong bonus)
  const openApiPath = join(process.cwd(), 'openapi.yaml')
  try {
    const spec = parseYaml(readFileSync(openApiPath, 'utf-8'))
    app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec))
  } catch {
    // If spec not present, skip docs route.
  }

  const repo = new TaskRepositoryKnex(opts.db)
  const service = new TaskService(repo)
  const controller = new TaskController(service)

  const api = express.Router()
  api.use(authApiKeyMiddleware)
  api.post('/tasks', wrap(controller.create))
  api.get('/tasks', wrap(controller.list))
  api.get('/tasks/:id', wrap(controller.getById))
  api.put('/tasks/:id', wrap(controller.update))
  api.patch('/tasks/:id', wrap(controller.patch))
  api.delete('/tasks/:id', wrap(controller.delete))

  app.use('/api', api)

  app.use(errorHandler)

  return app
}

function parseCorsOrigins(value: string | undefined): string[] | boolean {
  if (!value) return true
  const list = value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  return list.length ? list : true
}

function wrap(
  handler: (req: express.Request, res: express.Response) => Promise<void>,
): express.RequestHandler {
  return (req, res, next) => {
    handler(req, res).catch(next)
  }
}
