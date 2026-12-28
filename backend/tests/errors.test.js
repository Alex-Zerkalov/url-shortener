import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { AppError } from '../src/utils/AppError.js';

function appThatThrows(error) {
  const app = express();
  app.get('/', () => {
    throw error;
  });
  app.use(errorHandler);
  return app;
}

describe('error handler', () => {
  it.each([
    [AppError.badRequest('bad'), 400, 'BAD_REQUEST'],
    [AppError.unauthorized(), 401, 'UNAUTHORIZED'],
    [AppError.forbidden(), 403, 'FORBIDDEN'],
    [AppError.notFound(), 404, 'NOT_FOUND'],
    [AppError.conflict('taken'), 409, 'CONFLICT'],
    [AppError.gone('expired'), 410, 'GONE'],
    [new URIError('x'), 400, 'BAD_REQUEST'],
  ])('%s', async (error, status, code) => {
    const res = await request(appThatThrows(error)).get('/');

    expect(res.status).toBe(status);
    expect(res.body.error.code).toBe(code);
  });

  it('passes field details to the client', async () => {
    const details = { url: ['Enter a valid URL'] };
    const res = await request(appThatThrows(AppError.badRequest('bad', details))).get('/');

    expect(res.body.error.details).toEqual(details);
  });

  it('hides the text of an unexpected error', async () => {
    const res = await request(appThatThrows(new Error('password=secret'))).get('/');

    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).not.toContain('secret');
  });
});
