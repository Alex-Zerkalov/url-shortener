import { request } from './client.js';

export const createLink = (body) => request('/links', { method: 'POST', body });

export const getLinks = ({ status, page }) => request(`/links?status=${status}&page=${page}`);
export const deleteLink = (code) => request(`/links/${code}`, { method: 'DELETE' });
