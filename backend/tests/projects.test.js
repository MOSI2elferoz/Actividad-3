process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

const request = require('supertest');
const app = require('../src/index');
const { sequelize } = require('../src/models');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Projects API', () => {
  test('GET /api/projects returns an empty array initially', async () => {
    const res = await request(app).get('/api/projects');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(0);
  });

  test('POST /api/projects creates a new project', async () => {
    const payload = { title: 'Lanzamiento MVP', description: 'Primer release publico' };
    const res = await request(app).post('/api/projects').send(payload);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(payload);
    expect(res.body.id).toBeDefined();
  });

  test('POST /api/projects rejects missing title (400)', async () => {
    const res = await request(app).post('/api/projects').send({ description: 'sin titulo' });
    expect(res.status).toBe(400);
  });

  test('GET /api/projects lists previously created projects', async () => {
    const res = await request(app).get('/api/projects');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
    expect(res.body[0]).toHaveProperty('title', 'Lanzamiento MVP');
  });

  test('PUT /api/projects/:id updates a project', async () => {
    const list = await request(app).get('/api/projects');
    const id = list.body[0].id;
    const res = await request(app)
      .put(`/api/projects/${id}`)
      .send({ title: 'Lanzamiento MVP v2', description: 'actualizado' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Lanzamiento MVP v2');
  });

  test('DELETE /api/projects/:id removes the project', async () => {
    const list = await request(app).get('/api/projects');
    const id = list.body[0].id;
    const res = await request(app).delete(`/api/projects/${id}`);
    expect(res.status).toBe(204);
    const after = await request(app).get('/api/projects');
    expect(after.body.find(p => p.id === id)).toBeUndefined();
  });
});
