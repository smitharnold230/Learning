import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('meditrack_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('meditrack_token');
            localStorage.removeItem('meditrack_user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getProfile: () => api.get('/auth/profile'),
    updateProfile: (data) => api.put('/auth/profile', data),
    changePassword: (data) => api.put('/auth/password', data),
    updateNotifications: (data) => api.put('/auth/notifications', data),
};

// Medicine APIs
export const medicineAPI = {
    getAll: () => api.get('/medicines'),
    getById: (id) => api.get(`/medicines/${id}`),
    create: (data) => api.post('/medicines', data),
    update: (id, data) => api.put(`/medicines/${id}`, data),
    delete: (id) => api.delete(`/medicines/${id}`),
    getTodaySchedule: () => api.get('/medicines/schedule/today'),
};

// Health Log APIs
export const healthLogAPI = {
    logVitals: (data) => api.post('/health-logs/vitals', data),
    logSymptoms: (data) => api.post('/health-logs/symptoms', data),
    getHistory: (params) => api.get('/health-logs', { params }),
    getTrends: (days) => api.get('/health-logs/trends', { params: { days } }),
    getSummary: () => api.get('/health-logs/summary'),
};

// Doctor APIs
export const doctorAPI = {
    getAll: (query, specialty) => api.get('/doctors', { params: { query, specialty } }),
    create: (data) => api.post('/doctors', data),
    update: (id, data) => api.put(`/doctors/${id}`, data),
    delete: (id) => api.delete(`/doctors/${id}`),
    getSpecialties: () => api.get('/doctors/specialties'),
    getById: (id) => api.get(`/doctors/${id}`),
};

// Appointment APIs
export const appointmentAPI = {
    createForDoctor: (doctorId, data) => api.post(`/doctors/${doctorId}/appointments`, { doctor_id: doctorId, ...data }),
    getForDoctor: (doctorId) => api.get(`/doctors/${doctorId}/appointments`),
    getAll: (status) => api.get('/appointments', { params: { status } }),
    getUpcoming: () => api.get('/appointments/upcoming'),
    update: (id, data) => api.put(`/appointments/${id}`, data),
    cancel: (id) => api.delete(`/appointments/${id}`),
};

// AI APIs
export const aiAPI = {
    chat: (message) => api.post('/ai/chat', { message }),
};

export const healthWarningsAPI = {
    getActiveWarnings: () => api.get('/health/warnings'),
    getWarningHistory: (limit = 50) => api.get(`/health/warnings/history?limit=${limit}`),
    acknowledgeWarning: (id) => api.put(`/health/warnings/${id}/acknowledge`),
    triggerCheck: () => api.post('/health/check'),
};

export default api;
