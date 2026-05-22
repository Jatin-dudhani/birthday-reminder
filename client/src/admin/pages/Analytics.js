import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Email as EmailIcon,
  WhatsApp as WhatsAppIcon,
  People as PeopleIcon,
  Notifications as NotificationsIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('30d');

  const userGrowthData = [
    { date: '2024-07-01', users: 1100, newUsers: 45 },
    { date: '2024-07-08', users: 1125, newUsers: 25 },
    { date: '2024-07-15', users: 1158, newUsers: 33 },
    { date: '2024-07-22', users: 1189, newUsers: 31 },
    { date: '2024-07-29', users: 1215, newUsers: 26 },
    { date: '2024-08-05', users: 1238, newUsers: 23 },
    { date: '2024-08-12', users: 1247, newUsers: 9 },
  ];

  const notificationData = [
    { date: '2024-08-01', email: 120, whatsapp: 89 },
    { date: '2024-08-02', email: 135, whatsapp: 95 },
    { date: '2024-08-03', email: 98, whatsapp: 76 },
    { date: '2024-08-04', email: 167, whatsapp: 123 },
    { date: '2024-08-05', email: 145, whatsapp: 102 },
    { date: '2024-08-06', email: 189, whatsapp: 134 },
    { date: '2024-08-07', email: 156, whatsapp: 118 },
  ];

  const platformUsage = [
    { name: 'Web', value: 65, color: '#8884d8' },
    { name: 'Mobile', value: 35, color: '#82ca9d' },
  ];

  const topUsers = [
    { id: 1, name: 'John Doe', contacts: 45, notifications: 234 },
    { id: 2, name: 'Jane Smith', contacts: 38, notifications: 189 },
    { id: 3, name: 'Mike Johnson', contacts: 35, notifications: 167 },
    { id: 4, name: 'Sarah Wilson', contacts: 32, notifications: 145 },
    { id: 5, name: 'Tom Brown', contacts: 29, notifications: 134 },
  ];

  const MetricCard = ({ title, value, change, icon, color }) => (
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
            <Box display="flex" alignItems="center" mt={1}>
              {change > 0 ? (
                <TrendingUpIcon fontSize="small" color="success" />
              ) : (
                <TrendingDownIcon fontSize="small" color="error" />
              )}
              <Typography 
                variant="body2" 
                color={change > 0 ? 'success.main' : 'error.main'}
                sx={{ ml: 0.5 }}
              >
                {change > 0 ? '+' : ''}{change}% vs last period
              </Typography>
            </Box>
          </Box>
          <Box sx={{ color: color, fontSize: 40 }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Analytics Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Comprehensive insights into user behavior and system performance.
            </Typography>
          </Box>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={timeRange}
              label="Time Range"
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <MenuItem value="7d">Last 7 days</MenuItem>
              <MenuItem value="30d">Last 30 days</MenuItem>
              <MenuItem value="90d">Last 90 days</MenuItem>
              <MenuItem value="1y">Last year</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Total Users"
            value="1,247"
            change={12}
            icon={<PeopleIcon />}
            color="primary.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Notifications Sent"
            value="8,456"
            change={8}
            icon={<NotificationsIcon />}
            color="success.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Email Success Rate"
            value="98.5%"
            change={2.1}
            icon={<EmailIcon />}
            color="info.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="WhatsApp Success Rate"
            value="97.2%"
            change={-0.5}
            icon={<WhatsAppIcon />}
            color="success.main"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* User Growth Chart */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              User Growth Over Time
            </Typography>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={userGrowthData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="users" 
                  stroke="#8884d8" 
                  fill="#8884d8" 
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Platform Usage */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Platform Usage
            </Typography>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={platformUsage}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {platformUsage.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Notification Trends */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Daily Notification Trends
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={notificationData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="email" fill="#8884d8" name="Email" />
                <Bar dataKey="whatsapp" fill="#82ca9d" name="WhatsApp" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Top Active Users */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Most Active Users
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Rank</TableCell>
                    <TableCell>User</TableCell>
                    <TableCell>Contacts</TableCell>
                    <TableCell>Notifications</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topUsers.map((user, index) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <Chip 
                          label={`#${index + 1}`} 
                          color={index === 0 ? 'primary' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.contacts}</TableCell>
                      <TableCell>{user.notifications}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* System Performance */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              System Performance Metrics
            </Typography>
            <Box mb={2}>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2">API Response Time</Typography>
                <Typography variant="body2" fontWeight="bold">145ms</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2">Database Query Time</Typography>
                <Typography variant="body2" fontWeight="bold">23ms</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2">Email Delivery Rate</Typography>
                <Typography variant="body2" fontWeight="bold">98.5%</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2">WhatsApp Delivery Rate</Typography>
                <Typography variant="body2" fontWeight="bold">97.2%</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2">System Uptime</Typography>
                <Typography variant="body2" fontWeight="bold">99.9%</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography variant="body2">Active Sessions</Typography>
                <Typography variant="body2" fontWeight="bold">234</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Recent Activities Summary */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Activity Summary (Last 24 Hours)
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Box textAlign="center" p={2}>
                  <Typography variant="h3" color="primary.main">
                    234
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    New Users Registered
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box textAlign="center" p={2}>
                  <Typography variant="h3" color="success.main">
                    1,456
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Notifications Sent
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box textAlign="center" p={2}>
                  <Typography variant="h3" color="info.main">
                    789
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Contacts Added
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box textAlign="center" p={2}>
                  <Typography variant="h3" color="warning.main">
                    23
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Birthdays Today
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Analytics;
