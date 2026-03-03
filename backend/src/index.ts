import { createServer } from 'http'

import { createApp } from './app'
import { createDb } from './config/db'
import { loadEnv } from './config/env'
import { logger } from './logger'

async function main() {
  const env = loadEnv()
  const db = createDb(env.DATABASE_URL)

  const app = createApp({ db })
  const server = createServer(app)

  server.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'server listening')
  })

  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'shutdown started')
    server.close(async () => {
      try {
        await db.destroy()
        logger.info('shutdown completed')
        process.exit(0)
      } catch (e) {
        logger.error({ err: e }, 'shutdown failed')
        process.exit(1)
      }
    })
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
}

main().catch((e) => {
  logger.error({ err: e }, 'fatal error')
  process.exit(1)
})
