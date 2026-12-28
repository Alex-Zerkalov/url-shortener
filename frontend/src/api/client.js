const BASE_URL = '/api/v1';
// Безкоштовний сервер після простою прокидається до хвилини, тому чекаємо довго.
const TIMEOUT = 70_000;

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR', details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function request(path, { method = 'GET', body } = {}) {
  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT),
    });
  } catch {
    throw new ApiError('No connection to the server. Check your internet and try again.');
  }

  if (response.status === 204) return null;

  // Проксі може повернути HTML замість JSON, якщо сервер недоступний.
  const data = await response.json().catch(() => null);

  if (!response.ok || data === null) {
    throw new ApiError(data?.error?.message ?? 'The server is not responding. Try again later.', {
      status: response.status,
      code: data?.error?.code ?? 'BAD_RESPONSE',
      details: data?.error?.details,
    });
  }

  return data;
}
