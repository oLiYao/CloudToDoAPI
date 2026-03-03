import { z } from 'zod'

import { TaskPriority, TaskStatus } from '../domain/task'

export const TaskIdParamSchema = z.object({
  id: z.string().uuid(),
})

const titleSchema = z
  .string()
  .min(3, 'Must be at least 3 characters')
  .max(120, 'Must be at most 120 characters')

const descriptionSchema = z.string().max(500, 'Must be at most 500 characters').optional()

const dueDateSchema = z.string().datetime().optional()

export const CreateTaskBodySchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  status: z.nativeEnum(TaskStatus).optional(),
  priority: z.nativeEnum(TaskPriority).optional(),
  dueDate: dueDateSchema,
})

export const UpdateTaskBodySchema = z.object({
  title: titleSchema,
  description: descriptionSchema.optional(),
  status: z.nativeEnum(TaskStatus),
  priority: z.nativeEnum(TaskPriority),
  dueDate: dueDateSchema.optional(),
})

export const PatchTaskBodySchema = z
  .object({
    status: z.nativeEnum(TaskStatus).optional(),
    priority: z.nativeEnum(TaskPriority).optional(),
  })
  .refine((v) => v.status || v.priority, {
    message: 'At least one of status or priority is required',
  })

export const ListTasksQuerySchema = z.object({
  status: z.nativeEnum(TaskStatus).optional(),
  priority: z.nativeEnum(TaskPriority).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
})

export type CreateTaskBody = z.infer<typeof CreateTaskBodySchema>
export type UpdateTaskBody = z.infer<typeof UpdateTaskBodySchema>
export type PatchTaskBody = z.infer<typeof PatchTaskBodySchema>
export type ListTasksQuery = z.infer<typeof ListTasksQuerySchema>
