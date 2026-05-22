import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import UsersManagement from './pages/UsersManagement';
import Analytics from './pages/Analytics';
import AdminSettings from './pages/AdminSettings';
// Import other admin pages as they are created

// Admin route protection component
const ProtectedAdminRoute = ({ children }) => {
  const isAdmin = localStorage.getItem('isAdmin') === 'true';
  const adminToken = localStorage.getItem('adminToken');
  
  if (!isAdmin || !adminToken) {
    return <Navigate to="/admin/login" replace />;
  }
  
  return children;
};

const AdminRoutes = () => {
  return (
    <Routes>
      {/* Admin Login Route */}
      <Route path="login" element={<AdminLogin />} />
      
      {/* Protected Admin Routes */}
      <Route path="/" element={
        <ProtectedAdminRoute>
          <AdminLayout />
        </ProtectedAdminRoute>
      }>
        {/* Default redirect to dashboard */}
        <Route index element={<Navigate to="dashboard" replace />} />
        
        {/* Admin Dashboard */}
        <Route path="dashboard" element={<AdminDashboard />} />
        
        {/* Users Management */}
        <Route path="users" element={<UsersManagement />} />
        
        {/* Analytics */}
        <Route path="analytics" element={<Analytics />} />
        
        {/* Settings */}
        <Route path="settings" element={<AdminSettings />} />
        
        {/* Placeholder routes for other admin pages */}
        <Route path="notifications" element={
          <div style={{ padding: '20px' }}>
            <h2>Notifications Management</h2>
            <p>This page is under development.</p>
          </div>
        } />
        
        <Route path="email-templates" element={
          <div style={{ padding: '20px' }}>
            <h2>Email Templates</h2>
            <p>This page is under development.</p>
          </div>
        } />
        
        <Route path="security" element={
          <div style={{ padding: '20px' }}>
            <h2>System Security</h2>
            <p>This page is under development.</p>
          </div>
        } />
        
        <Route path="bug-reports" element={
          <div style={{ padding: '20px' }}>
            <h2>Bug Reports</h2>
            <p>This page is under development.</p>
          </div>
        } />
        
        <Route path="profile" element={
          <div style={{ padding: '20px' }}>
            <h2>Admin Profile</h2>
            <p>This page is under development.</p>
          </div>
        } />
      </Route>
    </Routes>
  );
};export default AdminRoutes;
