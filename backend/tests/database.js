import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import EmbeddedPostgres from 'embedded-postgres';

const host = '127.0.0.1';

async function availablePort() {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, host, resolve);
  });
  const { port } = server.address();
  await server[Symbol.asyncDispose]();
  return port;
}

export async function startTestDatabase() {
  const port = await availablePort();
  const password = randomBytes(24).toString('hex');
  const databaseDir = await mkdtemp(join(tmpdir(), 'url-shortener-'));
  const server = new EmbeddedPostgres({
    databaseDir,
    port,
    user: 'postgres',
    password,
    authMethod: 'scram-sha-256',
    initdbFlags: [
      '--encoding=UTF8',
      '--locale-provider=builtin',
      '--locale=C',
      '--builtin-locale=C.UTF-8',
    ],
    postgresFlags: ['-h', host, '-c', 'timezone=UTC'],
    onLog: () => {},
  });

  async function stop() {
    await server.stop();
    await rm(databaseDir, { recursive: true, maxRetries: 5 });
  }

  try {
    await server.initialise();
    await server.start();
    // Міграції завжди використовують адресу щойно створеного кластера.
    const connectionString = `postgresql://postgres:${password}@${host}:${port}/postgres`;
    await promisify(execFile)(
      process.execPath,
      ['node_modules/prisma/build/index.js', 'migrate', 'deploy'],
      {
        env: { ...process.env, DATABASE_URL: connectionString },
      },
    );
    const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
    return { db, stop };
  } catch (error) {
    await stop();
    throw error;
  }
}
