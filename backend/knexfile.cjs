require('dotenv').config()

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required')
}

/** @type {import('knex').Knex.Config} */
module.exports = {
  client: 'pg',
  connection: databaseUrl,
  migrations: {
    directory: './migrations',
  },
  pool: { min: 0, max: 10 },
}
