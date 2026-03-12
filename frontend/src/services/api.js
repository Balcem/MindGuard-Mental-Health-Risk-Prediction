import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(config => {
  const stored = localStorage.getItem('mindguard_auth')
  if (stored) {
    const { token } = JSON.parse(stored)
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('mindguard_auth')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data)
}

export const dashboardApi = {
  getKpis: () => api.get('/dashboard/kpis'),
  getDepartmentRisk: () => api.get('/dashboard/department-risk'),
  getTrends: () => api.get('/dashboard/trends'),
  getFeatureImportance: () => api.get('/dashboard/feature-importance'),
  getRiskDistribution: () => api.get('/dashboard/risk-distribution')
}

export const patientsApi = {
  getAll: (params) => api.get('/patients', { params }),
  getById: (id) => api.get(`/patients/${id}`),
  create: (data) => api.post('/patients', data),
  update: (id, data) => api.put(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`)
}

export const chatApi = {
  send: (message) => api.post('/chat', { message })
}

export const reportsApi = {
  getSummary: () => api.get('/reports/summary'),
  downloadCsv: (params) => api.get('/reports/csv', { params, responseType: 'blob' })
}

export const usersApi = {
  getAll: () => api.get('/users'),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`)
}

export default api
