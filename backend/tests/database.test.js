import { afterAll, beforeAll, expect, it } from 'vitest';
import { startTestDatabase } from './database.js';

let db;
let stop;
let ownerId;
const date = new Date('2026-01-01T00:00:00Z');
const user = (username) => db.user.create({ data: { username, passwordHash: 'test-hash' } });
const link = (shortCode, id = ownerId) =>
  db.link.create({ data: { ownerId: id, shortCode, originalUrl: 'https://example.org' } });

beforeAll(async () => {
  ({ db, stop } = await startTestDatabase());
  ownerId = (await user('Денис')).id;
}, 60000);

afterAll(async () => {
  try {
    await db?.$disconnect();
  } finally {
    await stop?.();
  }
}, 15000);

it.each(['Денис', 'дЕНИс'])('rejects duplicate username %s', async (name) => {
  await expect(user(name)).rejects.toMatchObject({ code: 'P2002' });
  expect(await db.user.findUnique({ where: { username: name } })).toMatchObject({ id: ownerId });
});

it('allows just one concurrent insert for a username', async () => {
  const results = await Promise.allSettled([user('Alice'), user('ALICE')]);
  expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
  expect(results.find((r) => r.status === 'rejected').reason.code).toBe('P2002');
});

it('keeps codes unique and case sensitive', async () => {
  await link('aB3dE6g');
  await expect(link('aB3dE6g')).rejects.toMatchObject({ code: 'P2002' });
  expect(await link('Ab3dE6g')).toMatchObject({ totalClicks: 0 });
});

it.each(['abcdef', 'abcdefgh', 'abcdefg '])('rejects invalid length %s', async (code) => {
  await expect(link(code)).rejects.toThrow(/Link_shortCode_check/);
});

it('rejects unknown owners and links', async () => {
  await expect(link('missing', -1)).rejects.toMatchObject({ code: 'P2003' });
  await expect(db.dailyClicks.create({ data: { linkId: -1, date } })).rejects.toMatchObject({
    code: 'P2003',
  });
});

it('keeps one counter per link per UTC day and increments atomically', async () => {
  const { id: linkId } = await link('counter');
  const data = { linkId, date };
  const where = { linkId_date: data };
  await db.dailyClicks.create({ data });
  await expect(db.dailyClicks.create({ data })).rejects.toMatchObject({ code: 'P2002' });
  await Promise.all(
    [1, 2].map(() => db.dailyClicks.update({ where, data: { count: { increment: 1 } } })),
  );
  expect(await db.dailyClicks.findUnique({ where })).toMatchObject({ count: 2, date });
});

it('protects owners and deletes daily statistics with their link', async () => {
  const { id: linkId } = await link('cascade');
  const row = await db.dailyClicks.create({
    data: { linkId, date },
    include: { link: { include: { owner: true } } },
  });
  expect(row.link.owner.id).toBe(ownerId);
  await expect(db.user.delete({ where: { id: ownerId } })).rejects.toMatchObject({ code: 'P2003' });
  await db.link.delete({ where: { id: linkId } });
  expect(await db.dailyClicks.count({ where: { linkId } })).toBe(0);
});

it('stores distinct revocations and preserves expiry instants', async () => {
  const expiresAt = new Date('2030-01-01T01:00:00+02:00');
  const data = { jti: 'session-one', expiresAt };
  expect(await db.revokedToken.create({ data })).toMatchObject({
    expiresAt,
    revokedAt: expect.any(Date),
  });
  await expect(db.revokedToken.create({ data })).rejects.toMatchObject({ code: 'P2002' });
  await db.revokedToken.create({ data: { ...data, jti: 'session-two' } });
  expect(await db.revokedToken.count()).toBe(2);
});
