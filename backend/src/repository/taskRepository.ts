import type { Knex } from 'knex'

import type { Task, TaskPriority, TaskStatus } from '../domain/task'

type TaskRow = {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date: Date | null
  created_at: Date
  updated_at: Date
}

function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    dueDate: row.due_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export type TaskCreateInput = {
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  dueDate: Date | null
}

export type TaskUpdateInput = {
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  dueDate: Date | null
}

export type TaskPatchInput = {
  status?: TaskStatus
  priority?: TaskPriority
}

export type TaskListFilters = {
  status?: TaskStatus
  priority?: TaskPriority
  limit: number
  offset: number
}

export type TaskListResult = {
  items: Task[]
  total: number
  limit: number
  offset: number
}

export interface TaskRepository {
  create(input: TaskCreateInput): Promise<Task>
  list(filters: TaskListFilters): Promise<TaskListResult>
  getById(id: string): Promise<Task | null>
  update(id: string, input: TaskUpdateInput): Promise<Task | null>
  patch(id: string, input: TaskPatchInput): Promise<Task | null>
  delete(id: string): Promise<boolean>
}

export class TaskRepositoryKnex implements TaskRepository {
  constructor(private readonly db: Knex) {}

  async create(input: TaskCreateInput): Promise<Task> {
    const [row] = await this.db<TaskRow>('tasks')
      .insert({
        title: input.title,
        description: input.description,
        status: input.status,
        priority: input.priority,
        due_date: input.dueDate,
      })
      .returning('*')

    return toTask(row)
  }

  async list(filters: TaskListFilters): Promise<TaskListResult> {
    const base = this.db<TaskRow>('tasks')

    if (filters.status) base.where('status', filters.status)
    if (filters.priority) base.where('priority', filters.priority)

    const countRows = (await base
      .clone()
      .count<{ count: string }>('* as count')) as unknown as Array<{ count: string }>
    const total = Number(countRows[0]?.count ?? 0)

    const rows = await base
      .clone()
      .orderBy('created_at', 'desc')
      .limit(filters.limit)
      .offset(filters.offset)
      .select('*')

    return {
      items: rows.map(toTask),
      total,
      limit: filters.limit,
      offset: filters.offset,
    }
  }

  async getById(id: string): Promise<Task | null> {
    const row = await this.db<TaskRow>('tasks').where({ id }).first('*')
    return row ? toTask(row) : null
  }

  async update(id: string, input: TaskUpdateInput): Promise<Task | null> {
    const [row] = await this.db<TaskRow>('tasks')
      .where({ id })
      .update({
        title: input.title,
        description: input.description,
        status: input.status,
        priority: input.priority,
        due_date: input.dueDate,
        updated_at: this.db.fn.now(),
      })
      .returning('*')

    return row ? toTask(row) : null
  }

  async patch(id: string, input: TaskPatchInput): Promise<Task | null> {
    const patch: Record<string, unknown> = {
      updated_at: this.db.fn.now(),
    }
    if (input.status) patch.status = input.status
    if (input.priority) patch.priority = input.priority

    const [row] = await this.db<TaskRow>('tasks').where({ id }).update(patch).returning('*')
    return row ? toTask(row) : null
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.db<TaskRow>('tasks').where({ id }).delete()
    return deleted > 0
  }
}
