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

describe('Auth API', () => {
  const credentials = {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    password: 'super-secret-123'
  };

  test('POST /api/auth/register creates a user and returns a JWT', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(credentials);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toMatchObject({
      name: credentials.name,
      email: credentials.email
    });
    expect(res.body.user).not.toHaveProperty('password');
  });

  test('POST /api/auth/register rejects duplicated email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(credentials);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/registrado/i);
  });

  test('POST /api/auth/register rejects short password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'X', email: 'x@example.com', password: '123' });
    expect(res.status).toBe(400);
  });

  test('POST /api/auth/login returns a token with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: credentials.email, password: credentials.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(credentials.email);
  });

  test('POST /api/auth/login rejects wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: credentials.email, password: 'wrong-password' });
    expect(res.status).toBe(401);
  });

  test('GET /api/users requires Bearer token', async () => {
    const res = await request(app).get('/api/users');
    expect(res.status).toBe(401);
  });

  test('GET /api/users/me returns the authenticated user', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: credentials.email, password: credentials.password });
    const token = loginRes.body.token;

    const meRes = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.email).toBe(credentials.email);
    expect(meRes.body).not.toHaveProperty('password');
  });
});
