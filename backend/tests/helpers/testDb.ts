import { createDb } from '../../src/config/db'

export function makeTestDb() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is required for tests')
  return createDb(url)
}

export async function migrateLatest() {
  const db = makeTestDb()
  try {
    await db.migrate.latest({ directory: 'migrations' })
  } finally {
    await db.destroy()
  }
}
