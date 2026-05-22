import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Create admin axios instance with interceptors
const adminApiClient = axios.create({
  baseURL: `${API_BASE_URL}/api/admin`
});

// Add admin token to every request
adminApiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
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
adminApiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('isAdmin');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

// Admin Authentication API
export const adminAuthAPI = {
  // Admin login
  login: async (credentials) => {
    try {
      const response = await adminApiClient.post('/login', credentials);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Login failed' };
    }
  },
  
  // Admin logout
  logout: () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('isAdmin');
    window.location.href = '/admin/login';
  },
};

// Admin Dashboard API
export const adminDashboardAPI = {
  // Get dashboard stats
  getStats: async () => {
    try {
      const response = await adminApiClient.get('/dashboard/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch stats' };
    }
  },
  
  // Get user growth data
  getUserGrowth: async () => {
    try {
      const response = await adminApiClient.get('/dashboard/user-growth');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch user growth data' };
    }
  },

  // Get system health
  getSystemHealth: async () => {
    try {
      const response = await adminApiClient.get('/system/health');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch system health' };
    }
  },
};

// Admin Users Management API
export const adminUsersAPI = {
  // Get all users with pagination and filters
  getUsers: async (page = 1, limit = 10, search = '') => {
    try {
      const response = await adminApiClient.get('/users', {
        params: { page, limit, search }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch users' };
    }
  },
  
  // Get user by ID
  getUser: async (userId) => {
    try {
      const response = await adminApiClient.get(`/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch user details' };
    }
  },
  
  // Update user status
  updateUserStatus: async (userId, isActive) => {
    try {
      const response = await adminApiClient.patch(`/users/${userId}/status`, { isActive });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update user status' };
    }
  },
  
  // Delete user
  deleteUser: async (userId) => {
    try {
      const response = await adminApiClient.delete(`/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete user' };
    }
  },
};

// Admin Analytics API
export const adminAnalyticsAPI = {
  // Get user analytics
  getUserAnalytics: (timeRange = '30d') => adminApiClient.get(`/analytics/users?range=${timeRange}`),
  
  // Get notification analytics
  getNotificationAnalytics: (timeRange = '30d') => adminApiClient.get(`/analytics/notifications?range=${timeRange}`),
  
  // Get platform usage
  getPlatformUsage: () => adminApiClient.get('/analytics/platform-usage'),
  
  // Get performance metrics
  getPerformanceMetrics: () => adminApiClient.get('/analytics/performance'),
  
  // Get top users
  getTopUsers: (limit = 10) => adminApiClient.get(`/analytics/top-users?limit=${limit}`),
  
  // Export analytics data
  exportData: (type, timeRange) => adminApiClient.get(`/analytics/export?type=${type}&range=${timeRange}`, {
    responseType: 'blob'
  }),
};

// Admin Notifications API
export const adminNotificationsAPI = {
  // Get notification queue
  getNotificationQueue: () => adminApiClient.get('/notifications/queue'),
  
  // Get notification logs
  getNotificationLogs: (params = {}) => adminApiClient.get('/notifications/logs', { params }),
  
  // Send broadcast notification
  sendBroadcast: (notificationData) => adminApiClient.post('/notifications/broadcast', notificationData),
  
  // Test notification service
  testNotificationService: (service) => adminApiClient.post(`/notifications/test/${service}`),
  
  // Get notification templates
  getTemplates: () => adminApiClient.get('/notifications/templates'),
  
  // Update notification template
  updateTemplate: (templateId, templateData) => adminApiClient.put(`/notifications/templates/${templateId}`, templateData),
};

// Admin System API
export const adminSystemAPI = {
  // Get system logs
  getSystemLogs: (params = {}) => adminApiClient.get('/system/logs', { params }),
  
  // Get system settings
  getSettings: () => adminApiClient.get('/system/settings'),
  
  // Update system settings
  updateSettings: (settings) => adminApiClient.put('/system/settings', settings),
  
  // Get backup status
  getBackupStatus: () => adminApiClient.get('/system/backup-status'),
  
  // Create backup
  createBackup: () => adminApiClient.post('/system/backup'),
  
  // Get security reports
  getSecurityReports: () => adminApiClient.get('/system/security-reports'),
  
  // Update security settings
  updateSecuritySettings: (settings) => adminApiClient.put('/system/security', settings),
};

// Admin Reports API
export const adminReportsAPI = {
  // Get bug reports
  getBugReports: (params = {}) => adminApiClient.get('/reports/bugs', { params }),
  
  // Update bug report status
  updateBugReport: (reportId, status) => adminApiClient.put(`/reports/bugs/${reportId}`, { status }),
  
  // Get user feedback
  getUserFeedback: (params = {}) => adminApiClient.get('/reports/feedback', { params }),
  
  // Generate custom report
  generateReport: (reportConfig) => adminApiClient.post('/reports/generate', reportConfig),
  
  // Export report
  exportReport: (reportId) => adminApiClient.get(`/reports/${reportId}/export`, {
    responseType: 'blob'
  }),
};

// Utility functions
export const adminUtils = {
  // Format date for admin panels
  formatDate: (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },
  
  // Format number with commas
  formatNumber: (num) => {
    return new Intl.NumberFormat().format(num);
  },
  
  // Calculate percentage change
  calculatePercentageChange: (current, previous) => {
    if (previous === 0) return 0;
    return ((current - previous) / previous * 100).toFixed(1);
  },
  
  // Get status color
  getStatusColor: (status) => {
    const colors = {
      active: 'success',
      inactive: 'default',
      suspended: 'error',
      pending: 'warning'
    };
    return colors[status] || 'default';
  },
  
  // Validate admin permissions
  hasPermission: (permission) => {
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    return isAdmin; // In a real app, you'd check specific permissions
  }
};

export default {
  adminAuthAPI,
  adminDashboardAPI,
  adminUsersAPI,
  adminAnalyticsAPI,
  adminNotificationsAPI,
  adminSystemAPI,
  adminReportsAPI,
  adminUtils
};
