import { afterEach, describe, expect, it, vi } from 'vitest';
import { request } from './client.js';

const respond = (status, body) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(body, { status })),
  );

afterEach(() => vi.unstubAllGlobals());

describe('request', () => {
  it('sends JSON to the versioned API', async () => {
    respond(200, '{"id":1}');

    await expect(request('/links', { method: 'POST', body: { a: 1 } })).resolves.toEqual({ id: 1 });
    expect(fetch).toHaveBeenCalledWith(
      '/api/v1/links',
      expect.objectContaining({ method: 'POST', body: '{"a":1}' }),
    );
  });

  it('returns null for 204', async () => {
    respond(204, null);
    await expect(request('/links/x', { method: 'DELETE' })).resolves.toBeNull();
  });

  it('passes the server message and code to the caller', async () => {
    respond(409, '{"error":{"code":"CONFLICT","message":"Taken"}}');

    await expect(request('/x')).rejects.toMatchObject({
      status: 409,
      code: 'CONFLICT',
      message: 'Taken',
    });
  });

  it('explains an HTML error page and a lost connection', async () => {
    respond(502, '<html></html>');
    await expect(request('/x')).rejects.toMatchObject({ status: 502, code: 'BAD_RESPONSE' });

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('failed')));
    await expect(request('/x')).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });
});
