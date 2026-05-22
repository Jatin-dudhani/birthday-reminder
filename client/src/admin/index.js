// Admin Panel for Birthday Reminder App
// This module provides comprehensive administrative functionality

export { default as AdminRoutes } from './AdminRoutes';
export { default as AdminLayout } from './components/AdminLayout';
export { default as AdminLogin } from './pages/AdminLogin';
export { default as AdminDashboard } from './pages/AdminDashboard';
export { default as UsersManagement } from './pages/UsersManagement';
export { default as Analytics } from './pages/Analytics';

// Admin services
export * from './services/adminAPI';

// Admin utilities and helpers
export const AdminConfig = {
  // Admin panel configuration
  ADMIN_PANEL_VERSION: '2.0',
  ADMIN_PANEL_NAME: 'Birthday Reminder Admin',
  
  // Permissions
  PERMISSIONS: {
    USERS_VIEW: 'users:view',
    USERS_EDIT: 'users:edit',
    USERS_DELETE: 'users:delete',
    ANALYTICS_VIEW: 'analytics:view',
    SYSTEM_SETTINGS: 'system:settings',
    NOTIFICATIONS_MANAGE: 'notifications:manage',
  },
  
  // Default pagination
  DEFAULT_PAGE_SIZE: 10,
  
  // Chart colors
  CHART_COLORS: {
    primary: '#8884d8',
    secondary: '#82ca9d',
    success: '#28a745',
    warning: '#ffc107',
    error: '#dc3545',
    info: '#17a2b8',
  },
  
  // Admin routes
  ROUTES: {
    LOGIN: '/admin/login',
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    ANALYTICS: '/admin/analytics',
    NOTIFICATIONS: '/admin/notifications',
    SETTINGS: '/admin/settings',
  },
};
