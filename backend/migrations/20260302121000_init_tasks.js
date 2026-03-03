/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function up(knex) {
  await knex.raw('CREATE EXTENSION IF NOT EXISTS "pgcrypto";')

  await knex.schema.createTable('tasks', (t) => {
    t.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'))
    t.string('title', 120).notNullable()
    t.string('description', 500).nullable()
    t.enu('status', ['NEW', 'IN_PROGRESS', 'DONE'], {
      useNative: true,
      enumName: 'task_status',
    })
      .notNullable()
      .defaultTo('NEW')
    t.enu('priority', ['LOW', 'MEDIUM', 'HIGH'], {
      useNative: true,
      enumName: 'task_priority',
    })
      .notNullable()
      .defaultTo('MEDIUM')
    t.timestamp('due_date', { useTz: true }).nullable()
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now())
    t.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now())

    t.index(['status'], 'idx_tasks_status')
    t.index(['priority'], 'idx_tasks_priority')
  })
}

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('tasks')
  await knex.raw('DROP TYPE IF EXISTS task_status;')
  await knex.raw('DROP TYPE IF EXISTS task_priority;')
}
