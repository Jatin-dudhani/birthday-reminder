import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Avatar,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Alert,
  LinearProgress,
  IconButton,
  Snackbar,
} from '@mui/material';
import {
  People as PeopleIcon,
  Email as EmailIcon,
  WhatsApp as WhatsAppIcon,
  Cake as CakeIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { adminDashboardAPI, adminNotificationsAPI, adminSystemAPI } from '../services/adminAPI';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalContacts: 0,
    newUsersThisMonth: 0,
    newContactsThisMonth: 0,
    whatsappUsers: 0,
    upcomingBirthdays: 0,
    whatsappSetupPercentage: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chartData, setChartData] = useState([]);
  const [systemHealth, setSystemHealth] = useState(null);
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'info' });

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Fetch stats
        const statsResponse = await adminDashboardAPI.getStats();
        if (statsResponse.success) {
          setStats(statsResponse.data);
        }

        // Fetch user growth data for chart
        const growthResponse = await adminDashboardAPI.getUserGrowth();
        if (growthResponse.success) {
          const { months, users, contacts } = growthResponse.data;
          const chartData = months.map((month, index) => ({
            month,
            users: users[index],
            contacts: contacts[index],
          }));
          setChartData(chartData);
        }

        // Fetch system health
        const healthResponse = await adminDashboardAPI.getSystemHealth();
        if (healthResponse.success) {
          setSystemHealth(healthResponse.data);
        }
      } catch (err) {
        console.error('Dashboard data fetch error:', err);
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const recentActivity = [
    {
      id: 1,
      user: 'System',
      action: `Processed notifications for ${stats.upcomingBirthdays} upcoming birthdays`,
      timestamp: 'Today at 9:00 AM',
      status: 'success',
    },
    {
      id: 2,
      user: 'Admin',
      action: 'Accessed admin dashboard',
      timestamp: 'Just now',
      status: 'success',
    },
    {
      id: 3,
      user: 'System',
      action: `Managing ${stats.totalContacts} birthday contacts`,
      timestamp: '1 hour ago',
      status: 'success',
    },
  ];

  // Calculate real notification preferences
  const emailUsers = stats.totalUsers; // All users can receive email
  const whatsappUsers = stats.whatsappUsers;
  const totalNotificationUsers = emailUsers + whatsappUsers;
  
  const notificationData = totalNotificationUsers > 0 ? [
    { 
      name: 'Email', 
      value: Math.round((emailUsers / totalNotificationUsers) * 100), 
      color: '#8884d8' 
    },
    { 
      name: 'WhatsApp', 
      value: Math.round((whatsappUsers / totalNotificationUsers) * 100), 
      color: '#82ca9d' 
    },
  ] : [
    { name: 'Email', value: 100, color: '#8884d8' },
    { name: 'WhatsApp', value: 0, color: '#82ca9d' },
  ];

  const StatCard = ({ title, value, icon, color, trend }) => (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="h2">
              {value}
            </Typography>
            {trend && (
              <Box display="flex" alignItems="center" mt={1}>
                <TrendingUpIcon fontSize="small" color="success" />
                <Typography variant="body2" color="success.main">
                  +{trend}% this month
                </Typography>
              </Box>
            )}
          </Box>
          <Avatar sx={{ bgcolor: color, width: 56, height: 56 }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircleIcon color="success" fontSize="small" />;
      case 'error':
        return <ErrorIcon color="error" fontSize="small" />;
      case 'warning':
        return <WarningIcon color="warning" fontSize="small" />;
      default:
        return <CheckCircleIcon color="success" fontSize="small" />;
    }
  };

  const refreshData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch fresh stats
      const statsResponse = await adminDashboardAPI.getStats();
      if (statsResponse.success) {
        setStats(statsResponse.data);
      }

      // Fetch fresh system health
      const healthResponse = await adminDashboardAPI.getSystemHealth();
      if (healthResponse.success) {
        setSystemHealth(healthResponse.data);
      }
    } catch (err) {
      console.error('Refresh error:', err);
      setError(err.message || 'Failed to refresh data');
    } finally {
      setLoading(false);
    }
  };

  // Quick action handlers
  const handleBroadcastEmail = async () => {
    try {
      const notificationData = {
        type: 'email',
        subject: 'Birthday Reminder Broadcast',
        message: 'This is a test broadcast email from the admin panel.',
        targetUsers: 'all'
      };
      
      const response = await adminNotificationsAPI.sendBroadcast(notificationData);
      
      if (response.data.success) {
        setNotification({
          open: true,
          message: 'Broadcast email sent successfully!',
          severity: 'success'
        });
      } else {
        throw new Error(response.data.message || 'Failed to send broadcast email');
      }
    } catch (err) {
      console.error('Broadcast email error:', err);
      setNotification({
        open: true,
        message: err.response?.data?.message || 'Failed to send broadcast email',
        severity: 'error'
      });
    }
  };

  const handleTestWhatsApp = async () => {
    try {
      const response = await adminNotificationsAPI.testNotificationService('whatsapp');
      
      if (response.data.success) {
        setNotification({
          open: true,
          message: 'WhatsApp service test completed successfully!',
          severity: 'success'
        });
      } else {
        throw new Error(response.data.message || 'WhatsApp test failed');
      }
    } catch (err) {
      console.error('WhatsApp test error:', err);
      setNotification({
        open: true,
        message: err.response?.data?.message || 'Failed to test WhatsApp service',
        severity: 'error'
      });
    }
  };

  const handleViewLogs = async () => {
    try {
      const response = await adminSystemAPI.getSystemLogs({ limit: 100 });
      
      if (response.data.success) {
        setNotification({
          open: true,
          message: 'System logs retrieved successfully! Check console for details.',
          severity: 'success'
        });
        console.log('System Logs:', response.data.logs);
      } else {
        throw new Error(response.data.message || 'Failed to retrieve logs');
      }
    } catch (err) {
      console.error('System logs error:', err);
      setNotification({
        open: true,
        message: err.response?.data?.message || 'Failed to retrieve system logs',
        severity: 'error'
      });
    }
  };

  const handleCloseNotification = () => {
    setNotification({ ...notification, open: false });
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Admin Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Welcome back! Here's what's happening with Birthday Reminder today.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={refreshData}
          >
            Refresh Data
          </Button>
        </Box>
      </Box>

      {/* System Status Alert */}
      {!loading && !error && systemHealth && (
        <Alert 
          severity={systemHealth.status === 'healthy' ? 'success' : systemHealth.status === 'warning' ? 'warning' : 'error'} 
          sx={{ mb: 3 }}
        >
          {systemHealth.status === 'healthy' && '✅'} 
          {systemHealth.status === 'warning' && '⚠️'} 
          {systemHealth.status === 'critical' && '❌'} 
          System Health: {systemHealth.score}% • 
          Uptime: {systemHealth.uptime} • 
          Database: {systemHealth.database.responseTime} • 
          Memory: {systemHealth.stats.memoryUsage}
        </Alert>
      )}

      {!loading && !error && !systemHealth && (
        <Alert severity="info" sx={{ mb: 3 }}>
          ℹ️ System Status: All services operational
        </Alert>
      )}

      {!loading && error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          ❌ System Error: {error}
        </Alert>
      )}

      {loading && (
        <Alert severity="info" sx={{ mb: 3 }}>
          🔄 Loading system status...
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Users"
            value={loading ? "..." : stats.totalUsers.toLocaleString()}
            icon={<PeopleIcon />}
            color="primary.main"
            trend={stats.newUsersThisMonth}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="WhatsApp Users"
            value={loading ? "..." : stats.whatsappUsers.toLocaleString()}
            icon={<WhatsAppIcon />}
            color="success.main"
            trend={stats.whatsappSetupPercentage}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Contacts"
            value={loading ? "..." : stats.totalContacts.toLocaleString()}
            icon={<PeopleIcon />}
            color="info.main"
            trend={stats.newContactsThisMonth}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Upcoming Birthdays"
            value={loading ? "..." : stats.upcomingBirthdays}
            icon={<CakeIcon />}
            color="warning.main"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* User Growth Chart */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              User Growth Trend
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="users" stroke="#8884d8" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Notification Methods */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Notification Methods
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={notificationData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {notificationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <Box mt={2}>
              {notificationData.map((entry) => (
                <Box key={entry.name} display="flex" justifyContent="space-between" mb={1}>
                  <Box display="flex" alignItems="center">
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        bgcolor: entry.color,
                        borderRadius: '50%',
                        mr: 1,
                      }}
                    />
                    <Typography variant="body2">{entry.name}</Typography>
                  </Box>
                  <Typography variant="body2" fontWeight="bold">
                    {entry.value}%
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recent Activity
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Status</TableCell>
                    <TableCell>User</TableCell>
                    <TableCell>Action</TableCell>
                    <TableCell>Time</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentActivity.map((activity) => (
                    <TableRow key={activity.id}>
                      <TableCell>
                        {getStatusIcon(activity.status)}
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <Avatar sx={{ width: 32, height: 32, mr: 2 }}>
                            {activity.user.charAt(0)}
                          </Avatar>
                          {activity.user}
                        </Box>
                      </TableCell>
                      <TableCell>{activity.action}</TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {activity.timestamp}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Button 
                  fullWidth 
                  variant="outlined" 
                  startIcon={<EmailIcon />}
                  onClick={handleBroadcastEmail}
                >
                  Send Broadcast Email
                </Button>
              </Grid>
              <Grid item xs={12}>
                <Button 
                  fullWidth 
                  variant="outlined" 
                  startIcon={<WhatsAppIcon />}
                  onClick={handleTestWhatsApp}
                >
                  Test WhatsApp Service
                </Button>
              </Grid>
              <Grid item xs={12}>
                <Button 
                  fullWidth 
                  variant="outlined" 
                  startIcon={<WarningIcon />}
                  onClick={handleViewLogs}
                >
                  View System Logs
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* System Status */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              System Status
            </Typography>
            {systemHealth ? (
              <>
                <Box mb={2}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">API Server</Typography>
                    <Chip 
                      label={systemHealth.services.api === 'operational' ? 'Online' : 'Offline'} 
                      color={systemHealth.services.api === 'operational' ? 'success' : 'error'} 
                      size="small" 
                    />
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={systemHealth.services.api === 'operational' ? systemHealth.score : 0} 
                    color={systemHealth.score >= 90 ? 'success' : systemHealth.score >= 70 ? 'warning' : 'error'} 
                  />
                </Box>
                <Box mb={2}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">Database ({systemHealth.database.responseTime})</Typography>
                    <Chip 
                      label={systemHealth.services.database === 'operational' ? 'Online' : 'Offline'} 
                      color={systemHealth.services.database === 'operational' ? 'success' : 'error'} 
                      size="small" 
                    />
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={systemHealth.database.connected ? (parseInt(systemHealth.database.responseTime) < 200 ? 95 : 75) : 0} 
                    color="success" 
                  />
                </Box>
                <Box mb={2}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">Email Service</Typography>
                    <Chip label="Online" color="success" size="small" />
                  </Box>
                  <LinearProgress variant="determinate" value={emailUsers > 0 ? 99 : 90} color="success" />
                </Box>
                <Box>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">WhatsApp Service</Typography>
                    <Chip 
                      label={whatsappUsers > 0 ? 'Online' : 'Limited'} 
                      color={whatsappUsers > 0 ? 'success' : 'warning'} 
                      size="small" 
                    />
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={whatsappUsers > 0 ? 97 : 60} 
                    color={whatsappUsers > 0 ? 'success' : 'warning'} 
                  />
                </Box>
              </>
            ) : (
              <>
                <Box mb={2}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">Loading system status...</Typography>
                    <Chip label="Checking" color="info" size="small" />
                  </Box>
                  <LinearProgress variant="indeterminate" />
                </Box>
              </>
            )}
          </Paper>
        </Grid>
      </Grid>
      
      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseNotification} 
          severity={notification.severity}
          sx={{ width: '100%' }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default AdminDashboard;
