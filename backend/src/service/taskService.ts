import { TaskPriority, TaskStatus, type Task } from '../domain/task'
import { notFound } from '../utils/errors'
import type {
  TaskListFilters,
  TaskListResult,
  TaskPatchInput,
  TaskRepository,
  TaskUpdateInput,
} from '../repository/taskRepository'

export class TaskService {
  constructor(private readonly repo: TaskRepository) {}

  async createTask(input: {
    title: string
    description?: string
    status?: TaskStatus
    priority?: TaskPriority
    dueDate?: string
  }): Promise<Task> {
    return this.repo.create({
      title: input.title,
      description: input.description ?? null,
      status: input.status ?? TaskStatus.NEW,
      priority: input.priority ?? TaskPriority.MEDIUM,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
    })
  }

  async listTasks(filters: TaskListFilters): Promise<TaskListResult> {
    return this.repo.list(filters)
  }

  async getTask(id: string): Promise<Task> {
    const task = await this.repo.getById(id)
    if (!task) throw notFound('Task not found')
    return task
  }

  async updateTask(id: string, input: TaskUpdateInput): Promise<Task> {
    const task = await this.repo.update(id, input)
    if (!task) throw notFound('Task not found')
    return task
  }

  async patchTask(id: string, input: TaskPatchInput): Promise<Task> {
    const task = await this.repo.patch(id, input)
    if (!task) throw notFound('Task not found')
    return task
  }

  async deleteTask(id: string): Promise<void> {
    const ok = await this.repo.delete(id)
    if (!ok) throw notFound('Task not found')
  }
}
