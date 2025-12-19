import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const alertService = {
    getAll: () => api.get('/alerts'),
    create: (data) => api.post('/alerts', data),
    updateStatus: (id, status) => api.put(`/alerts/${id}`, { status }),
};

export const touristService = {
    getAll: () => api.get('/tourists'),
    getOne: (id) => api.get(`/tourists/${id}`),
    verify: (hash) => api.get(`/tourists/verify/${hash}`),
};

export const dashboardService = {
    getStats: () => api.get('/dashboard/stats'),
};

export const locationService = {
    getHistory: (touristId) => api.get(`/locations/tourist/${touristId}`),
    getCurrent: (touristId) => api.get(`/locations/current/${touristId}`),
};

export default api;
