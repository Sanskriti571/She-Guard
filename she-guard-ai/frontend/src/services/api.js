import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sheguard_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem('sheguard_token')
      localStorage.removeItem('sheguard_user')
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/users/me'),
}

export const surveyApi = {
  submit: (data) => api.post('/survey', data),
}

export const contactsApi = {
  list: () => api.get('/trusted-contacts'),
  add: (data) => api.post('/trusted-contacts', data),
  update: (id, data) => api.put(`/trusted-contacts/${id}`, data),
  remove: (id) => api.delete(`/trusted-contacts/${id}`),
}

export const journeysApi = {
  create: (data) => api.post('/journeys', data),
  list: () => api.get('/journeys'),
  get: (id) => api.get(`/journeys/${id}`),
  analyze: (id) => api.post(`/journeys/${id}/analyze`),
  selectRoute: (id, routeId) => api.post(`/journeys/${id}/select-route`, { route_id: routeId }),
  start: (id) => api.post(`/journeys/${id}/start`),
  end: (id) => api.post(`/journeys/${id}/end`),
  updateLocation: (id, lat, lng) => api.post(`/journeys/${id}/location`, { lat, lng }),
}

export const incidentsApi = {
  report: (data) => api.post('/incidents', data),
  list: () => api.get('/incidents'),
}

export const resourcesApi = {
  nearby: (lat, lng) => api.get('/nearby-safety-resources', { params: { lat, lng } }),
  nearest: (lat, lng) => api.get('/nearby-safety-resources/nearest', { params: { lat, lng } }),
  mapProvider: () => api.get('/config/map-provider'),
}

export const audioApi = {
  analyze: (data) => api.post('/audio/analyze', data),
}

export const safetyApi = {
  evaluate: (data) => api.post('/safety/evaluate', data),
  triggerEmergency: (data) => api.post('/emergency/trigger', data),
  resolveEmergency: (alertId) => api.post(`/emergency/${alertId}/resolve`),
}

export default api
