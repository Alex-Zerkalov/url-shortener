import { describe, expect, it } from 'vitest';
import { parseEnv } from '../src/config/env.js';

const valid = {
  CLIENT_ORIGIN: 'https://short.example',
  PUBLIC_URL: 'https://short.example/',
};

describe('environment', () => {
  it.each([undefined, '', 'https://example.org'])(
    'rejects invalid production DATABASE_URL (%s)',
    (DATABASE_URL) => {
      expect(() => parseEnv({ ...valid, NODE_ENV: 'production', DATABASE_URL })).toThrow(
        /DATABASE_URL/,
      );
    },
  );

  it('accepts a PostgreSQL connection in production', () => {
    const DATABASE_URL = 'postgresql://localhost/app';
    expect(parseEnv({ ...valid, NODE_ENV: 'production', DATABASE_URL }).DATABASE_URL).toBe(
      DATABASE_URL,
    );
  });

  it('applies defaults and strips the trailing slash', () => {
    const env = parseEnv(valid);

    expect(env).toMatchObject({ NODE_ENV: 'development', PORT: 4000, TRUST_PROXY_HOPS: 0 });
    expect(env.PUBLIC_URL).toBe('https://short.example');
  });

  it('treats an empty string as a missing value', () => {
    expect(parseEnv({ ...valid, PORT: '' }).PORT).toBe(4000);
    expect(() => parseEnv({ ...valid, CLIENT_ORIGIN: '' })).toThrow(/CLIENT_ORIGIN/);
  });

  it('names every invalid variable', () => {
    expect(() => parseEnv({ CLIENT_ORIGIN: 'ftp://x.example', PORT: '99999' })).toThrow(
      /PORT[\s\S]*CLIENT_ORIGIN[\s\S]*PUBLIC_URL/,
    );
  });

  it('rejects an origin with a path', () => {
    expect(() => parseEnv({ ...valid, PUBLIC_URL: 'https://short.example/app' })).toThrow(/path/);
  });
});
