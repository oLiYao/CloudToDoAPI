import type { Request, Response } from 'express'

import {
  CreateTaskBodySchema,
  ListTasksQuerySchema,
  PatchTaskBodySchema,
  TaskIdParamSchema,
  UpdateTaskBodySchema,
} from '../dto/taskDto'
import { TaskPriority, TaskStatus } from '../domain/task'
import type { TaskService } from '../service/taskService'
import { fromZodError } from '../utils/errors'

export class TaskController {
  constructor(private readonly service: TaskService) {}

  create = async (req: Request, res: Response) => {
    const parsed = CreateTaskBodySchema.safeParse(req.body)
    if (!parsed.success) throw fromZodError(parsed.error, 'Invalid request body')

    const task = await this.service.createTask(parsed.data)
    res.status(201).json(toTaskResponse(task))
  }

  list = async (req: Request, res: Response) => {
    const parsed = ListTasksQuerySchema.safeParse(req.query)
    if (!parsed.success) throw fromZodError(parsed.error, 'Invalid query params')

    const result = await this.service.listTasks(parsed.data)
    res.status(200).json({
      items: result.items.map(toTaskResponse),
      total: result.total,
      limit: result.limit,
      offset: result.offset,
    })
  }

  getById = async (req: Request, res: Response) => {
    const parsed = TaskIdParamSchema.safeParse(req.params)
    if (!parsed.success) throw fromZodError(parsed.error, 'Invalid task id')

    const task = await this.service.getTask(parsed.data.id)
    res.status(200).json(toTaskResponse(task))
  }

  update = async (req: Request, res: Response) => {
    const idParsed = TaskIdParamSchema.safeParse(req.params)
    if (!idParsed.success) throw fromZodError(idParsed.error, 'Invalid task id')

    const bodyParsed = UpdateTaskBodySchema.safeParse(req.body)
    if (!bodyParsed.success) throw fromZodError(bodyParsed.error, 'Invalid request body')

    const task = await this.service.updateTask(idParsed.data.id, {
      title: bodyParsed.data.title,
      description: bodyParsed.data.description ?? null,
      status: bodyParsed.data.status,
      priority: bodyParsed.data.priority,
      dueDate: bodyParsed.data.dueDate ? new Date(bodyParsed.data.dueDate) : null,
    })

    res.status(200).json(toTaskResponse(task))
  }

  patch = async (req: Request, res: Response) => {
    const idParsed = TaskIdParamSchema.safeParse(req.params)
    if (!idParsed.success) throw fromZodError(idParsed.error, 'Invalid task id')

    const bodyParsed = PatchTaskBodySchema.safeParse(req.body)
    if (!bodyParsed.success) throw fromZodError(bodyParsed.error, 'Invalid request body')

    const task = await this.service.patchTask(idParsed.data.id, bodyParsed.data)
    res.status(200).json(toTaskResponse(task))
  }

  delete = async (req: Request, res: Response) => {
    const idParsed = TaskIdParamSchema.safeParse(req.params)
    if (!idParsed.success) throw fromZodError(idParsed.error, 'Invalid task id')

    await this.service.deleteTask(idParsed.data.id)
    res.status(204).send()
  }
}

function toTaskResponse(task: {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  dueDate: Date | null
  createdAt: Date
  updatedAt: Date
}) {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate ? task.dueDate.toISOString() : null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  }
}
