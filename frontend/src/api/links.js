import { request } from './client.js';

export const createLink = (body) => request('/links', { method: 'POST', body });
