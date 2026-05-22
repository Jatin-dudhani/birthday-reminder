import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import WhatsAppSetup from './pages/WhatsAppSetup';
import Contacts from './pages/Contacts';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';

// Import Admin Routes
import AdminRoutes from './admin/AdminRoutes';

const theme = createTheme({
  palette: {
    primary: {
      main: '#667eea',
    },
    secondary: {
      main: '#764ba2',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        },
      },
    },
  },
});

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  return user ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  return !user ? children : <Navigate to="/" />;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            {/* Admin Routes - No Navbar */}
            <Route path="/admin/*" element={<AdminRoutes />} />
            
            {/* Regular App Routes - With Navbar */}
            <Route 
              path="/" 
              element={
                <div className="app">
                  <Navbar />
                  <main className="main-content">
                    <PrivateRoute>
                      <Dashboard />
                    </PrivateRoute>
                  </main>
                </div>
              } 
            />
            <Route 
              path="/contacts" 
              element={
                <div className="app">
                  <Navbar />
                  <main className="main-content">
                    <PrivateRoute>
                      <Contacts />
                    </PrivateRoute>
                  </main>
                </div>
              } 
            />
            <Route 
              path="/profile" 
              element={
                <div className="app">
                  <Navbar />
                  <main className="main-content">
                    <PrivateRoute>
                      <Profile />
                    </PrivateRoute>
                  </main>
                </div>
              } 
            />
            <Route 
              path="/notifications" 
              element={
                <div className="app">
                  <Navbar />
                  <main className="main-content">
                    <PrivateRoute>
                      <Notifications />
                    </PrivateRoute>
                  </main>
                </div>
              } 
            />
            <Route 
              path="/login" 
              element={
                <div className="app">
                  <Navbar />
                  <main className="main-content">
                    <PublicRoute>
                      <Login />
                    </PublicRoute>
                  </main>
                </div>
              } 
            />
            <Route 
              path="/register" 
              element={
                <div className="app">
                  <Navbar />
                  <main className="main-content">
                    <PublicRoute>
                      <Register />
                    </PublicRoute>
                  </main>
                </div>
              } 
            />
            <Route 
              path="/whatsapp-setup" 
              element={
                <div className="app">
                  <Navbar />
                  <main className="main-content">
                    <PrivateRoute>
                      <WhatsAppSetup />
                    </PrivateRoute>
                  </main>
                </div>
              } 
            />
          </Routes>
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
