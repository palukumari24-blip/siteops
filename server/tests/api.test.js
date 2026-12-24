import { execSync } from 'node:child_process';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { pool } from '../src/db/pool.js';

const password = 'Password123!';

async function loginAs(email) {
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send({ email, password }).expect(200);
  return agent;
}

describe('SiteOps API', () => {
  let manager, engineer1, engineer2;

  beforeAll(async () => {
    if (!new URL(process.env.DATABASE_URL).pathname.endsWith('_test')) {
      throw new Error('Refusing to run: not a test database');
    }
    execSync('node src/db/seed.js', { env: process.env });
    manager = await loginAs('manager@siteops.test');
    engineer1 = await loginAs('engineer1@siteops.test');
    engineer2 = await loginAs('engineer2@siteops.test');
  }, 30000);

  afterAll(() => pool.end());

  it('logs in only with the correct password', async () => {
    await loginAs('admin@siteops.test');
    await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@siteops.test', password: 'wrong' })
      .expect(401);
  });

  it('stops an engineer creating a ticket', async () => {
    await engineer1.post('/api/tickets').send({}).expect(403);
  });

  it("stops an engineer opening another engineer's ticket", async () => {
    await engineer1.get('/api/tickets/3').expect(403);
  });

  it('rejects open to closed', async () => {
    await manager.patch('/api/tickets/1/status').send({ status: 'closed' }).expect(409);
  });

  it('requires a note to resolve', async () => {
    await engineer2.patch('/api/tickets/3/status').send({ status: 'resolved' }).expect(400);
  });

  it('writes history on a status change', async () => {
    const before = await engineer1.get('/api/tickets/2').expect(200);
    await engineer1.patch('/api/tickets/2/status').send({ status: 'in_progress' }).expect(200);
    const after = await engineer1.get('/api/tickets/2').expect(200);
    expect(after.body.history).toHaveLength(before.body.history.length + 1);
    expect(after.body.history.at(-1).new_value).toBe('in_progress');
  });
});