import { verify } from 'argon2';
import request from 'supertest';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { register as registerHandler } from '../src/routes/register.js';
import { createApp } from '../src/app.js';
import { startTestDatabase } from './database.js';

let db;
let stop;
let app;
const password = 'Example1';
const register = (data) => request(app).post('/api/v1/auth/register').send(data);

beforeAll(async () => {
  ({ db, stop } = await startTestDatabase());
  app = createApp(db);
}, 60000);

afterAll(async () => {
  try {
    await db?.$disconnect();
  } finally {
    await stop?.();
  }
}, 15000);

it.each([
  ['missing username', { password }],
  ['blank username', { username: '   ', password }],
  ['two-character username', { username: 'ab', password }],
  ['31-character username', { username: 'a'.repeat(31), password }],
  ['oversized username', { username: 'a'.repeat(6000), password }],
  ['invisible character', { username: 'ali\u200Bce', password }],
  ['Cyrillic lookalike', { username: '\u0430lice', password }],
  ['leading space', { username: ' alice', password }],
  ['punctuation', { username: 'alice.1', password }],
  ['129-character password', { username: 'Bob', password: 'Ab1' + 'x'.repeat(126) }],
  ['invalid username type', { username: 42, password }],
  ['null byte in username', { username: 'a\0b', password }],
  ['missing password', { username: 'Bob' }],
  ['invalid password type', { username: 'Bob', password: [] }],
  ['short password', { username: 'Bob', password: 'Abcdef1' }],
  ['invalid Unicode', { username: 'Bob', password: 'Abcdef1\uD800' }],
  ['seven Unicode characters', { username: 'Bob', password: 'Abcde1😀' }],
  ['no digit', { username: 'Bob', password: 'Abcdefgh' }],
  ['no uppercase', { username: 'Bob', password: 'abcdefg1' }],
  ['no lowercase', { username: 'Bob', password: 'ABCDEFG1' }],
])('rejects %s without creating a user', async (_, data) => {
  const before = await db.user.count();
  const res = await register(data);
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('BAD_REQUEST');
  if (typeof data.password === 'string') expect(res.text).not.toContain(data.password);
  expect(await db.user.count()).toBe(before);
});

it.each([
  ['Denys', 'Denys'],
  ['Alice', 'aLiCe'],
])('returns 409 when %s is registered again as %s', async (username, duplicate) => {
  await register({ username, password }).expect(201);
  const res = await register({ username: duplicate, password });
  expect(res.status).toBe(409);
  expect(res.body).toEqual({ error: { code: 'CONFLICT', message: 'Username is taken' } });
});

it.each([
  ['A_1', password],
  ['User-'.repeat(6), 'Ab1' + 'x'.repeat(125)],
])('accepts valid length limits for %s', async (username, value) => {
  await register({ username, password: value }).expect(201);
});

it('creates one account under concurrent requests', async () => {
  const results = await Promise.all(
    ['Olena', 'OLENA'].map((username) => register({ username, password })),
  );
  expect(results.map((res) => res.status).sort()).toEqual([201, 409]);
  expect(await db.user.count({ where: { username: 'olena' } })).toBe(1);
});

it('stores only a salted Argon2id hash and returns the public fields without login', async () => {
  const username = 'UserOne';
  const res = await register({ username, password, id: -1, passwordHash: 'ignored' }).expect(201);
  const stored = await db.user.findUniqueOrThrow({ where: { username } });
  expect(res.body).toEqual({ id: stored.id, username });
  expect(stored.id).toBeGreaterThan(0);
  expect(res.headers['set-cookie']).toBeUndefined();
  expect(JSON.stringify(stored)).not.toContain(password);
  expect(stored.passwordHash.startsWith('$argon2id$')).toBe(true);
  expect(await verify(stored.passwordHash, password)).toBe(true);
  expect(await verify(stored.passwordHash, 'WrongPass1')).toBe(false);
  await register({ username: 'UserTwo', password }).expect(201);
  const second = await db.user.findUniqueOrThrow({ where: { username: 'UserTwo' } });
  expect(second.passwordHash).not.toBe(stored.passwordHash);
});

it('logs the database error code without the message or credentials', async () => {
  const error = Object.assign(new Error('private database details'), { code: 'P1001' });
  const log = { error: vi.fn() };
  const user = { create: vi.fn().mockRejectedValue(error) };
  const req = { body: { username: 'Test', password }, app: { locals: { db: { user } } }, log };
  await expect(registerHandler(req)).rejects.toMatchObject({ status: 500 });
  expect(log.error.mock.calls).toEqual([[{ code: 'P1001' }, 'Failed to register user']]);
});

it('does not expose database errors', async () => {
  const broken = createApp({
    user: {
      create: async () => {
        throw new Error('private database details');
      },
    },
  });
  const res = await request(broken)
    .post('/api/v1/auth/register')
    .send({ username: 'Test', password });
  expect(res.status).toBe(500);
  expect(res.body).toEqual({
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on our side' },
  });
});

it('does not use a default database if none was configured', async () => {
  await request(createApp())
    .post('/api/v1/auth/register')
    .send({ username: 'Test', password })
    .expect(503);
});
