import './App.css'
import { type FormEvent, useEffect, useMemo, useState } from 'react'
import type { ApiError, Task, TaskPriority, TaskStatus } from './api'
import { createTask, getApiKey, listTasks, patchTask, setApiKey } from './api'

function App() {
  const [items, setItems] = useState<Task[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const [apiKey, setApiKeyState] = useState(() => getApiKey())

  const [filterStatus, setFilterStatus] = useState<TaskStatus | ''>('')
  const [filterPriority, setFilterPriority] = useState<TaskPriority | ''>('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM')
  const [dueDate, setDueDate] = useState('')

  const filters = useMemo(
    () => ({
      status: filterStatus || undefined,
      priority: filterPriority || undefined,
    }),
    [filterPriority, filterStatus],
  )

  const refresh = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await listTasks({ ...filters, limit: 100, offset: 0 })
      setItems(res.items)
    } catch (e) {
      setError(e as ApiError)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status, filters.priority])

  const onAdd = async (ev: FormEvent) => {
    ev.preventDefault()
    setError(null)
    try {
      await createTask({
        title,
        description: description.trim() ? description.trim() : undefined,
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      })
      setTitle('')
      setDescription('')
      setPriority('MEDIUM')
      setDueDate('')
      await refresh()
    } catch (e) {
      setError(e as ApiError)
    }
  }

  const onChangeStatus = async (id: string, status: TaskStatus) => {
    setError(null)
    try {
      const updated = await patchTask(id, { status })
      setItems((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (e) {
      setError(e as ApiError)
    }
  }

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>Cloud ToDo</h1>
          <p className="subtitle">MVP: list, add, status update, filters</p>
        </div>
        <div className="header-actions">
          <label className="api-key">
            API key
            <input
              value={apiKey}
              onChange={(e) => {
                const v = e.target.value
                setApiKeyState(v)
                setApiKey(v)
              }}
              placeholder="X-API-Key"
            />
          </label>
          <button className="secondary" onClick={() => void refresh()} disabled={loading}>
            Refresh
          </button>
        </div>
      </header>

      {error ? (
        <div className="error">
          <div className="error-title">
            {error.code}: {error.message}
          </div>
          {error.requestId ? <div className="error-meta">requestId: {error.requestId}</div> : null}
          {error.details?.length ? (
            <ul>
              {error.details.map((d, idx) => (
                <li key={idx}>
                  {d.field ? <strong>{d.field}</strong> : null} {d.message}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <section className="panel">
        <h2>Add task</h2>
        <form className="form" onSubmit={onAdd}>
          <label>
            Title *
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              minLength={3}
              maxLength={120}
              required
            />
          </label>

          <label>
            Description
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
            />
          </label>

          <div className="row">
            <label>
              Priority
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
              </select>
            </label>

            <label>
              Due date
              <input
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </label>
          </div>

          <button disabled={loading}>Create</button>
        </form>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2>Tasks</h2>
          <div className="filters">
            <label>
              Status
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as TaskStatus | '')}
              >
                <option value="">All</option>
                <option value="NEW">NEW</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="DONE">DONE</option>
              </select>
            </label>
            <label>
              Priority
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value as TaskPriority | '')}
              >
                <option value="">All</option>
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
              </select>
            </label>
          </div>
        </div>

        {loading ? <div className="muted">Loading…</div> : null}

        {items.length ? (
          <ul className="list">
            {items.map((t) => (
              <li key={t.id} className="item">
                <div className="item-main">
                  <div className="item-title">
                    {t.title}{' '}
                    <span className={`pill pri-${t.priority.toLowerCase()}`}>{t.priority}</span>
                  </div>
                  {t.description ? <div className="item-desc">{t.description}</div> : null}
                  <div className="item-meta">
                    {t.dueDate ? (
                      <span>Due: {new Date(t.dueDate).toLocaleString()}</span>
                    ) : (
                      <span>No due date</span>
                    )}
                  </div>
                </div>
                <div className="item-side">
                  <label>
                    Status
                    <select
                      value={t.status}
                      onChange={(e) => void onChangeStatus(t.id, e.target.value as TaskStatus)}
                      disabled={loading}
                    >
                      <option value="NEW">NEW</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="DONE">DONE</option>
                    </select>
                  </label>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="muted">No tasks yet.</div>
        )}
      </section>
    </div>
  )
}

export default App
