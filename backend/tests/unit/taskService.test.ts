import { TaskPriority, TaskStatus, type Task } from '../../src/domain/task'
import { TaskService } from '../../src/service/taskService'
import type { TaskListResult, TaskRepository } from '../../src/repository/taskRepository'
import { AppError } from '../../src/utils/errors'

function makeTask(overrides: Partial<Task> = {}): Task {
  const now = new Date()
  return {
    id: '00000000-0000-0000-0000-000000000000',
    title: 'Test task',
    description: null,
    status: TaskStatus.NEW,
    priority: TaskPriority.MEDIUM,
    dueDate: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

function makeRepo(overrides: Partial<TaskRepository> = {}): TaskRepository {
  const listResult: TaskListResult = { items: [], total: 0, limit: 20, offset: 0 }
  return {
    create: jest.fn(async () => makeTask()),
    list: jest.fn(async () => listResult),
    getById: jest.fn(async () => makeTask()),
    update: jest.fn(async () => makeTask()),
    patch: jest.fn(async () => makeTask()),
    delete: jest.fn(async () => true),
    ...overrides,
  }
}

describe('TaskService', () => {
  test('createTask applies defaults', async () => {
    const repo = makeRepo({
      create: jest.fn(async (input) =>
        makeTask({ status: input.status, priority: input.priority }),
      ),
    })
    const service = new TaskService(repo)

    const created = await service.createTask({ title: 'Hello world' })

    expect(created.status).toBe(TaskStatus.NEW)
    expect(created.priority).toBe(TaskPriority.MEDIUM)
  })

  test('createTask converts dueDate string to Date', async () => {
    const repo = makeRepo({
      create: jest.fn(async (input) => makeTask({ dueDate: input.dueDate })),
    })
    const service = new TaskService(repo)

    const dueDate = '2026-03-02T10:00:00.000Z'
    const created = await service.createTask({ title: 'With due date', dueDate })

    expect(created.dueDate?.toISOString()).toBe(dueDate)
  })

  test('getTask throws NOT_FOUND when missing', async () => {
    const repo = makeRepo({ getById: jest.fn(async () => null) })
    const service = new TaskService(repo)

    await expect(service.getTask('00000000-0000-0000-0000-000000000001')).rejects.toMatchObject<
      Partial<AppError>
    >({
      statusCode: 404,
      code: 'NOT_FOUND',
    })
  })

  test('updateTask throws NOT_FOUND when missing', async () => {
    const repo = makeRepo({ update: jest.fn(async () => null) })
    const service = new TaskService(repo)

    await expect(
      service.updateTask('id', {
        title: 't',
        description: null,
        status: TaskStatus.NEW,
        priority: TaskPriority.MEDIUM,
        dueDate: null,
      }),
    ).rejects.toMatchObject({ statusCode: 404, code: 'NOT_FOUND' })
  })

  test('patchTask throws NOT_FOUND when missing', async () => {
    const repo = makeRepo({ patch: jest.fn(async () => null) })
    const service = new TaskService(repo)

    await expect(service.patchTask('id', { status: TaskStatus.DONE })).rejects.toMatchObject({
      statusCode: 404,
      code: 'NOT_FOUND',
    })
  })

  test('deleteTask throws NOT_FOUND when missing', async () => {
    const repo = makeRepo({ delete: jest.fn(async () => false) })
    const service = new TaskService(repo)

    await expect(service.deleteTask('id')).rejects.toMatchObject({
      statusCode: 404,
      code: 'NOT_FOUND',
    })
  })
})
