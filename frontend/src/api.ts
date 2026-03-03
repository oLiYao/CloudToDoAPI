export type TaskStatus = 'NEW' | 'IN_PROGRESS' | 'DONE'
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH'

export type Task = {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null
  createdAt: string
  updatedAt: string
}

export type ApiError = {
  code: string
  message: string
  details?: Array<{ field?: string; message: string }>
  requestId?: string
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''
const DEFAULT_API_KEY = (import.meta.env.VITE_API_KEY as string | undefined) ?? ''

export function getApiKey(): string {
  try {
    const stored = window.localStorage.getItem('todo_api_key')
    return stored ?? DEFAULT_API_KEY
  } catch {
    return DEFAULT_API_KEY
  }
}

export function setApiKey(value: string) {
  try {
    if (value) window.localStorage.setItem('todo_api_key', value)
    else window.localStorage.removeItem('todo_api_key')
  } catch {
    // ignore
  }
}

async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('content-type', 'application/json')
  const apiKey = getApiKey()
  if (apiKey) headers.set('x-api-key', apiKey)

  const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers })
  if (res.status === 204) return undefined as unknown as T

  const text = await res.text()
  const body = text ? JSON.parse(text) : undefined

  if (!res.ok) {
    throw body as ApiError
  }

  return body as T
}

export async function listTasks(params: {
  status?: TaskStatus
  priority?: TaskPriority
  limit?: number
  offset?: number
}) {
  const sp = new URLSearchParams()
  if (params.status) sp.set('status', params.status)
  if (params.priority) sp.set('priority', params.priority)
  sp.set('limit', String(params.limit ?? 50))
  sp.set('offset', String(params.offset ?? 0))
  return http<{ items: Task[]; total: number; limit: number; offset: number }>(`/api/tasks?${sp}`)
}

export async function createTask(input: {
  title: string
  description?: string
  priority?: TaskPriority
  dueDate?: string
}) {
  return http<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(input) })
}

export async function patchTask(
  id: string,
  input: { status?: TaskStatus; priority?: TaskPriority },
) {
  return http<Task>(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(input) })
}
