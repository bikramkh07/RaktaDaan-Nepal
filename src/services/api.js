import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api', // Pointing to local Laravel API
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
});

// Request interceptor to add the auth token to headers
api.interceptors.request.use(config => {
    const token = localStorage.getItem('raktadaan_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, error => {
    return Promise.reject(error);
});

// Auth Services
export const loginAPI = async (credentials) => {
    const response = await api.post('/login', credentials);
    return response.data;
};

export const registerAPI = async (userData) => {
    const response = await api.post('/register', userData);
    return response.data;
};

export const logoutAPI = async () => {
    const response = await api.post('/logout');
    return response.data;
};

export const fetchUserAPI = async () => {
    const response = await api.get('/user');
    return response.data;
};

// Request Services
export const fetchRequestsAPI = async () => {
    const response = await api.get('/requests');
    return response.data;
};

export const createRequestAPI = async (data) => {
    const response = await api.post('/requests', data);
    return response.data;
};

export const acceptRequestAPI = async (id) => {
    const response = await api.post(`/requests/${id}/accept`);
    return response.data;
};

export const markReceivedAPI = async (id) => {
    const response = await api.post(`/requests/${id}/receive`);
    return response.data;
};

// Donor Services
export const fetchDonorsAPI = async () => {
    const response = await api.get('/donors');
    return response.data;
};

export const updateAvailabilityAPI = async (available) => {
    const response = await api.put('/donors/availability', { available });
    return response.data;
};

// Hospital & Stock Services
export const fetchHospitalsAPI = async () => {
    const response = await api.get('/hospitals');
    return response.data;
};

export const updateStockAPI = async (hospitalId, stock) => {
    const response = await api.post('/hospitals/stock', { hospital_id: hospitalId, stock });
    return response.data;
};

// Notification Services
export const fetchNotificationsAPI = async () => {
    const response = await api.get('/notifications');
    return response.data;
};

export default api;
