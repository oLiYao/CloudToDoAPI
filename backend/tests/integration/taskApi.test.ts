import request from 'supertest'

import { createApp } from '../../src/app'
import { makeTestDb, migrateLatest } from '../helpers/testDb'

describe('Task API (integration)', () => {
  beforeAll(async () => {
    process.env.API_KEY = 'test-key'
    await migrateLatest()
  })

  const db = makeTestDb()
  const app = createApp({ db })

  beforeEach(async () => {
    await db.raw('TRUNCATE TABLE tasks;')
  })

  afterAll(async () => {
    await db.destroy()
  })

  test('POST /api/tasks creates task and GET /api/tasks lists it', async () => {
    const createdRes = await request(app)
      .post('/api/tasks')
      .set('X-API-Key', 'test-key')
      .send({ title: 'My task', priority: 'HIGH' })
      .expect(201)

    expect(createdRes.body).toHaveProperty('id')
    expect(createdRes.body.title).toBe('My task')
    expect(createdRes.body.priority).toBe('HIGH')
    expect(createdRes.body.status).toBe('NEW')

    const listRes = await request(app)
      .get('/api/tasks?limit=10&offset=0')
      .set('X-API-Key', 'test-key')
      .expect(200)

    expect(listRes.body.total).toBe(1)
    expect(listRes.body.items).toHaveLength(1)
    expect(listRes.body.items[0].id).toBe(createdRes.body.id)
  })

  test('PATCH /api/tasks/{id} updates status', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .set('X-API-Key', 'test-key')
      .send({ title: 'Status change' })
      .expect(201)

    const patched = await request(app)
      .patch(`/api/tasks/${created.body.id}`)
      .set('X-API-Key', 'test-key')
      .send({ status: 'DONE' })
      .expect(200)

    expect(patched.body.status).toBe('DONE')
  })

  test('DELETE /api/tasks/{id} returns 204 then 404 on GET', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .set('X-API-Key', 'test-key')
      .send({ title: 'To delete' })
      .expect(201)

    await request(app)
      .delete(`/api/tasks/${created.body.id}`)
      .set('X-API-Key', 'test-key')
      .expect(204)

    const notFound = await request(app)
      .get(`/api/tasks/${created.body.id}`)
      .set('X-API-Key', 'test-key')
      .expect(404)

    expect(notFound.body).toMatchObject({
      code: 'NOT_FOUND',
    })
  })

  test('401 when missing API key', async () => {
    const res = await request(app).get('/api/tasks').expect(401)
    expect(res.body).toMatchObject({ code: 'UNAUTHORIZED' })
  })

  test('400 on validation error', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('X-API-Key', 'test-key')
      .send({ title: 'a' })
      .expect(400)

    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' })
    expect(Array.isArray(res.body.details)).toBe(true)
  })
})
