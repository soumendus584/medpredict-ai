import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

export const getDatasets = () => api.get('/api/datasets').then((r) => r.data)

export const getModelPerformance = (disease) =>
  api.get(disease ? `/api/model-performance/${disease}` : '/api/model-performance').then((r) => r.data)

export const getDiseaseFields = (disease) =>
  api.get(`/api/disease-fields/${disease}`).then((r) => r.data)

export const predictDisease = (disease, features) =>
  api.post(`/api/predict/${disease}`, { features }).then((r) => r.data)

export const getShapExplanation = (disease, features) =>
  api.post(`/api/shap/${disease}`, { features }).then((r) => r.data)

export const getFeatureImportance = (disease) =>
  api.get(`/api/feature-importance/${disease}`).then((r) => r.data)

export const getDatasetAnalysis = (disease) =>
  api.get(`/api/dataset-analysis/${disease}`).then((r) => r.data)

export const generateReport = (payload) =>
  api.post('/api/generate-report', payload, { responseType: 'blob' }).then((r) => r.data)

export default api
