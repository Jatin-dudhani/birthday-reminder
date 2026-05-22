import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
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
  IconButton,
  Alert,
  CircularProgress,
  Button,
} from '@mui/material';
import {
  CakeOutlined as CakeIcon,
  People as PeopleIcon,
  Notifications as NotificationsIcon,
  Email as EmailIcon,
  WhatsApp as WhatsAppIcon,  // SMS removed
  Add as AddIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { contactsAPI, notificationsAPI } from '../services/api';
import { formatDateShort, isBirthdayToday, getDaysUntilBirthday } from '../services/api';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const navigate = useNavigate();
  const { token, loading: authLoading } = useAuth();
  const [upcomingBirthdays, setUpcomingBirthdays] = useState([]);
  const [notificationStats, setNotificationStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Only fetch data when auth is ready and we have a token
    if (!authLoading && token) {
      fetchDashboardData();
    }
  }, [authLoading, token]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [birthdaysResponse, statsResponse] = await Promise.all([
        contactsAPI.getUpcomingBirthdays(),
        notificationsAPI.getNotificationStats(),
      ]);
      
      setUpcomingBirthdays(birthdaysResponse.data);
      setNotificationStats(statsResponse.data);
      setError(null);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data');
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const testBirthdayNotifications = async () => {
    try {
      setLoading(true);
      const response = await contactsAPI.testBirthdayNotifications();
      toast.success(response.data.message);
    } catch (error) {
      console.error('Error testing birthday notifications:', error);
      toast.error('Failed to test birthday notifications');
    } finally {
      setLoading(false);
    }
  };

  const getNotificationIcon = (method) => {
    switch (method) {
      case 'email':
        return <EmailIcon />;
      case 'whatsapp':
        return <WhatsAppIcon />;
      default:
        return <NotificationsIcon />;
    }
  };

  const getBirthdayChipColor = (daysUntil) => {
    if (daysUntil === 0) return 'error';
    if (daysUntil <= 1) return 'warning';
    return 'primary';
  };

  const getBirthdayChipLabel = (daysUntil) => {
    if (daysUntil === 0) return 'Today!';
    if (daysUntil === 1) return 'Tomorrow';
    return `${daysUntil} days`;
  };

  if (authLoading || loading) {
    return (
      <Container>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Welcome back! Here's what's happening with your birthday reminders.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Stats Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <CakeIcon />
                </Avatar>
                <Box>
                  <Typography color="text.secondary" variant="caption">
                    Upcoming Birthdays
                  </Typography>
                  <Typography variant="h5">
                    {upcomingBirthdays.length}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>
                  <NotificationsIcon />
                </Avatar>
                <Box>
                  <Typography color="text.secondary" variant="caption">
                    Total Notifications
                  </Typography>
                  <Typography variant="h5">
                    {notificationStats?.totalNotifications || 0}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <TrendingUpIcon />
                </Avatar>
                <Box>
                  <Typography color="text.secondary" variant="caption">
                    Recent (30 days)
                  </Typography>
                  <Typography variant="h5">
                    {notificationStats?.recentNotifications || 0}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                  <PeopleIcon />
                </Avatar>
                <Box>
                  <Typography color="text.secondary" variant="caption">
                    Today's Birthdays
                  </Typography>
                  <Typography variant="h5">
                    {upcomingBirthdays.filter(contact => contact.daysUntil === 0).length}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Upcoming Birthdays */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">
                Upcoming Birthdays
              </Typography>
              <Box display="flex" gap={1}>
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={testBirthdayNotifications}
                  disabled={loading}
                >
                  🧪 Test Notifications
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/contacts')}
                >
                  Add Contact
                </Button>
              </Box>
            </Box>
            
            {upcomingBirthdays.length === 0 ? (
              <Box textAlign="center" py={4}>
                <CakeIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No upcoming birthdays
                </Typography>
                <Typography color="text.secondary">
                  Add some contacts to start receiving birthday reminders!
                </Typography>
                <Button
                  variant="contained"
                  sx={{ mt: 2 }}
                  onClick={() => navigate('/contacts')}
                >
                  Add Your First Contact
                </Button>
              </Box>
            ) : (
              <Box>
                {upcomingBirthdays.map((contact) => (
                  <Card key={contact._id} sx={{ mb: 2, border: contact.daysUntil === 0 ? '2px solid' : '1px solid', borderColor: contact.daysUntil === 0 ? 'error.main' : 'divider' }}>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center">
                          <Avatar sx={{ mr: 2, bgcolor: getBirthdayChipColor(contact.daysUntil) === 'error' ? 'error.main' : 'primary.main' }}>
                            {contact.name.charAt(0).toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography variant="h6">
                              {contact.name}
                            </Typography>
                            <Typography color="text.secondary" variant="body2">
                              {formatDateShort(contact.birthDate)} • {contact.relationship || 'Contact'}
                            </Typography>
                          </Box>
                        </Box>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Chip
                            label={getBirthdayChipLabel(contact.daysUntil)}
                            color={getBirthdayChipColor(contact.daysUntil)}
                            variant={contact.daysUntil === 0 ? 'filled' : 'outlined'}
                          />
                          {contact.daysUntil === 0 && (
                            <CakeIcon color="error" />
                          )}
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Notification Stats */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Notification Methods
            </Typography>
            
            {!notificationStats?.byMethod || notificationStats.byMethod.length === 0 ? (
              <Box textAlign="center" py={2}>
                <NotificationsIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                <Typography color="text.secondary" variant="body2">
                  No notifications sent yet
                </Typography>
              </Box>
            ) : (
              <Box>
                {notificationStats.byMethod.map((method) => (
                  <Box key={method._id} sx={{ mb: 2 }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                      <Box display="flex" alignItems="center">
                        {getNotificationIcon(method._id)}
                        <Typography variant="body1" sx={{ ml: 1, textTransform: 'capitalize' }}>
                          {method._id}
                        </Typography>
                      </Box>
                      <Typography variant="h6">
                        {method.total}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ pl: 4 }}>
                      {method.statuses.map((status) => (
                        <Box key={status.status} display="flex" justifyContent="space-between">
                          <Typography variant="body2" color="text.secondary">
                            {status.status}:
                          </Typography>
                          <Typography variant="body2">
                            {status.count}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
            
            <Button
              fullWidth
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => navigate('/notifications')}
            >
              View All Notifications
            </Button>
          </Paper>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/contacts')}
                >
                  Add Contact
                </Button>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<PeopleIcon />}
                  onClick={() => navigate('/contacts')}
                >
                  Manage Contacts
                </Button>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<NotificationsIcon />}
                  onClick={() => navigate('/notifications')}
                >
                  View Notifications
                </Button>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<TrendingUpIcon />}
                  onClick={() => navigate('/profile')}
                >
                  Settings
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;
