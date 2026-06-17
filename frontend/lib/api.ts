import axios from 'axios'

const API_BASE = 'http://localhost:8037'

const api = axios.create({ baseURL: API_BASE })

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api

export const authApi = {
  login: (username: string, password: string) =>
    api.post('/api/auth/login', { username, password }),
  register: (email: string, username: string, password: string) =>
    api.post('/api/auth/register', { email, username, password }),
  me: () => api.get('/api/auth/me'),
  users: () => api.get('/api/auth/users'),
}

export const tagApi = {
  getCategories: () => api.get('/api/tags/categories'),
  createCategory: (data: { name: string; description?: string }) =>
    api.post('/api/tags/categories', data),
  deleteCategory: (id: number) => api.delete(`/api/tags/categories/${id}`),
  getTags: (categoryId?: number) =>
    api.get('/api/tags', { params: categoryId ? { category_id: categoryId } : {} }),
  createTag: (data: { name: string; description?: string; category_id: number; color?: string }) =>
    api.post('/api/tags', data),
  updateTag: (id: number, data: { name?: string; description?: string; color?: string }) =>
    api.put(`/api/tags/${id}`, data),
  deleteTag: (id: number) => api.delete(`/api/tags/${id}`),
  getRules: () => api.get('/api/tags/rules'),
  createRule: (data: { tag_id: number; rule_type: string; condition: string }) =>
    api.post('/api/tags/rules', data),
  deleteRule: (id: number) => api.delete(`/api/tags/rules/${id}`),
}

export const userTagApi = {
  assignTag: (user_id: number, tag_id: number, note?: string) =>
    api.post('/api/user-tags', { user_id, tag_id, note }),
  removeTag: (user_id: number, tag_id: number) =>
    api.delete(`/api/user-tags/${user_id}/${tag_id}`),
  getUserTags: (user_id: number) => api.get(`/api/user-tags/user/${user_id}`),
  getHistory: (user_id: number) => api.get(`/api/user-tags/history/${user_id}`),
  getTagUsers: (tag_id: number) => api.get(`/api/user-tags/tag/${tag_id}/users`),
}

export const campaignApi = {
  list: () => api.get('/api/campaigns'),
  get: (id: number) => api.get(`/api/campaigns/${id}`),
  create: (data: any) => api.post('/api/campaigns', data),
  update: (id: number, data: any) => api.put(`/api/campaigns/${id}`, data),
  delete: (id: number) => api.delete(`/api/campaigns/${id}`),
  activate: (id: number) => api.post(`/api/campaigns/${id}/activate`),
  convert: (id: number) => api.post(`/api/campaigns/${id}/convert`),
}

export const analyticsApi = {
  overview: () => api.get('/api/analytics/overview'),
  tagCoverage: () => api.get('/api/analytics/tag-coverage'),
  campaignReach: () => api.get('/api/analytics/campaign-reach'),
  tagCorrelation: () => api.get('/api/analytics/tag-correlation'),
  userTagDistribution: () => api.get('/api/analytics/user-tag-distribution'),
}
