import api from './axios';

export const notesApi = {
  // Notes
  getNotes: (params) => api.get('/notes', { params }),
  getNote: (id) => api.get(`/notes/${id}`),
  createNote: (data) => api.post('/notes', data),
  updateNote: (id, data) => api.put(`/notes/${id}`, data),
  deleteNote: (id) => api.delete(`/notes/${id}`),

  // Notebooks
  getNotebooks: () => api.get('/notebooks'),
  getNotebook: (id) => api.get(`/notebooks/${id}`),
  createNotebook: (data) => api.post('/notebooks', data),
  updateNotebook: (id, data) => api.put(`/notebooks/${id}`, data),
  deleteNotebook: (id) => api.delete(`/notebooks/${id}`),

  // Search
  search: (query) => api.get('/search', { params: { q: query } }),
};

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const powershellApi = {
  // Scripts
  getScripts: (params) => api.get('/powershell', { params }),
  getScript: (id) => api.get(`/powershell/${id}`),
  createScript: (data) => api.post('/powershell', data),
  updateScript: (id, data) => api.put(`/powershell/${id}`, data),
  deleteScript: (id) => api.delete(`/powershell/${id}`),
  getCategories: () => api.get('/powershell/meta/categories'),
};
