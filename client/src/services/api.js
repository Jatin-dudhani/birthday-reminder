import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Create axios instance with interceptors
const apiClient = axios.create({
  baseURL: API_BASE_URL
});

// Add token to every request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Contacts API
export const contactsAPI = {
  // Get all contacts
  getContacts: () => apiClient.get('/api/contacts'),
  
  // Get a specific contact
  getContact: (id) => apiClient.get(`/api/contacts/${id}`),
  
  // Create new contact
  createContact: (contactData) => apiClient.post('/api/contacts', contactData),
  
  // Update contact
  updateContact: (id, contactData) => apiClient.put(`/api/contacts/${id}`, contactData),
  
  // Delete contact
  deleteContact: (id) => apiClient.delete(`/api/contacts/${id}`),
  
  // Get upcoming birthdays
  getUpcomingBirthdays: () => apiClient.get('/api/contacts/birthdays/upcoming'),
  
  // Test birthday notifications
  testBirthdayNotifications: () => apiClient.post('/api/contacts/test-birthday-notifications'),
};

// Notifications API
export const notificationsAPI = {
  // Get notification history
  getNotifications: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiClient.get(`/api/notifications?${queryString}`);
  },
  
  // Send test notification
  sendTestNotification: (testData) => apiClient.post('/api/notifications/test', testData),
  
  // Get notification statistics
  getNotificationStats: () => apiClient.get('/api/notifications/stats'),
};

// Auth API (separate from main API since it doesn't need token)
export const authAPI = {
  login: (credentials) => axios.post(`${API_BASE_URL}/api/auth/login`, credentials),
  register: (userData) => axios.post(`${API_BASE_URL}/api/auth/register`, userData),
  getMe: () => apiClient.get('/api/auth/me'),
  updateProfile: (profileData) => apiClient.put('/api/auth/profile', profileData),
  completeWhatsAppSetup: () => apiClient.post('/api/auth/complete-whatsapp-setup'),
};

// Utility functions
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatDateShort = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
};

export const calculateAge = (birthDate) => {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
};

export const getDaysUntilBirthday = (birthDate) => {
  const today = new Date();
  const birth = new Date(birthDate);
  
  // Set birth year to current year
  birth.setFullYear(today.getFullYear());
  
  // If birthday already passed this year, set to next year
  if (birth < today) {
    birth.setFullYear(today.getFullYear() + 1);
  }
  
  const timeDiff = birth.getTime() - today.getTime();
  const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
  
  return daysDiff;
};

export const isBirthdayToday = (birthDate) => {
  const today = new Date();
  const birth = new Date(birthDate);
  
  return today.getMonth() === birth.getMonth() && today.getDate() === birth.getDate();
};

export const isBirthdayInDays = (birthDate, days) => {
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + days);
  
  const birth = new Date(birthDate);
  
  return targetDate.getMonth() === birth.getMonth() && targetDate.getDate() === birth.getDate();
};

// Error handling utility
export const handleAPIError = (error) => {
  if (error.response) {
    // Server responded with error status
    return error.response.data.message || 'An error occurred';
  } else if (error.request) {
    // Request was made but no response received
    return 'Network error. Please check your connection.';
  } else {
    // Something else happened
    return 'An unexpected error occurred';
  }
};
