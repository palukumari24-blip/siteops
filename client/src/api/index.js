import { request } from './client.js';

const post = (path, body) => request(path, { method: 'POST', body });
const patch = (path, body) => request(path, { method: 'PATCH', body });

export const api = {
  me: () => request('/auth/me'),
  login: (data) => post('/auth/login', data),
  logout: () => post('/auth/logout'),
  users: () => request('/users'),
  createUser: (data) => post('/users', data),
  engineers: () => request('/engineers'),
  sites: () => request('/sites'),
  createSite: (data) => post('/sites', data),
  updateSite: (id, data) => patch(`/sites/${id}`, data),
  tickets: (query) => request(`/tickets?${query}`),
  ticket: (id) => request(`/tickets/${id}`),
  createTicket: (data) => post('/tickets', data),
  assign: (id, engineerId) => patch(`/tickets/${id}/assign`, { engineerId }),
  setStatus: (id, data) => patch(`/tickets/${id}/status`, data),
  comment: (id, body) => post(`/tickets/${id}/comments`, { body }),
};