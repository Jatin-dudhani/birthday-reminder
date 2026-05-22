import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Grid,
} from '@mui/material';
import {
  Email as EmailIcon,
  WhatsApp as WhatsAppIcon,  // SMS removed
  Send as SendIcon,
  Refresh as RefreshIcon,
  FilterList as FilterIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material';
import { notificationsAPI } from '../services/api';
import { formatDate } from '../services/api';
import { toast } from 'react-toastify';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [openTestDialog, setOpenTestDialog] = useState(false);
  const [testNotification, setTestNotification] = useState({
    method: 'email',
    message: '',
  });
  const [filters, setFilters] = useState({
    status: '',
    method: '',
  });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchNotifications();
    fetchStats();
  }, [currentPage, filters]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        ...filters,
      };
      
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '') {
          delete params[key];
        }
      });
      
      const response = await notificationsAPI.getNotifications(params);
      setNotifications(response.data.notifications);
      setTotalPages(response.data.totalPages);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await notificationsAPI.getNotificationStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching notification stats:', error);
    }
  };

  const handlePageChange = (event, newPage) => {
    setCurrentPage(newPage + 1);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
    }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      method: '',
    });
    setCurrentPage(1);
  };

  const handleTestNotificationChange = (e) => {
    const { name, value } = e.target;
    setTestNotification(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const sendTestNotification = async () => {
    try {
      setSending(true);
      await notificationsAPI.sendTestNotification(testNotification);
      toast.success(`Test ${testNotification.method} notification sent successfully!`);
      setOpenTestDialog(false);
      setTestNotification({ method: 'email', message: '' });
      fetchNotifications();
      fetchStats();
    } catch (error) {
      console.error('Error sending test notification:', error);
      toast.error('Failed to send test notification');
    } finally {
      setSending(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'sent':
        return 'success';
      case 'failed':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getMethodIcon = (method) => {
    switch (method) {
      case 'email':
        return <EmailIcon fontSize="small" />;
      case 'whatsapp':
        return <WhatsAppIcon fontSize="small" />;
      default:
        return null;
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'today':
        return 'Birthday Today';
      case 'advance':
        return '3 Days Advance';
      default:
        return type;
    }
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Notifications
        </Typography>
        <Typography variant="body1" color="text.secondary">
          View your notification history and test notification services.
        </Typography>
      </Box>

      {/* Stats Cards */}
      {stats && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="text.secondary" variant="caption">
                      Total Notifications
                    </Typography>
                    <Typography variant="h4">
                      {stats.totalNotifications}
                    </Typography>
                  </Box>
                  <AssessmentIcon color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="text.secondary" variant="caption">
                      Recent (30 days)
                    </Typography>
                    <Typography variant="h4">
                      {stats.recentNotifications}
                    </Typography>
                  </Box>
                  <RefreshIcon color="secondary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="text.secondary" variant="caption">
                      Success Rate
                    </Typography>
                    <Typography variant="h4">
                      {stats.totalNotifications > 0 
                        ? `${Math.round((stats.byMethod?.reduce((acc, method) => {
                            const sent = method.statuses.find(s => s.status === 'sent')?.count || 0;
                            return acc + sent;
                          }, 0) / stats.totalNotifications) * 100)}%`
                        : '0%'
                      }
                    </Typography>
                  </Box>
                  <SendIcon color="success" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box>
                  <Typography color="text.secondary" variant="caption" gutterBottom>
                    Methods Used
                  </Typography>
                  <Box display="flex" gap={1} mt={1}>
                    {stats.byMethod?.map((method) => (
                      <Chip
                        key={method._id}
                        icon={getMethodIcon(method._id)}
                        label={`${method._id} (${method.total})`}
                        size="small"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      <Paper>
        {/* Header with actions */}
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
            <Typography variant="h6">
              Notification History ({total})
            </Typography>
            <Box display="flex" gap={1}>
              <Button
                variant="outlined"
                startIcon={<SendIcon />}
                onClick={() => setOpenTestDialog(true)}
              >
                Test Notification
              </Button>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={() => {
                  fetchNotifications();
                  fetchStats();
                }}
              >
                Refresh
              </Button>
            </Box>
          </Box>
        </Box>

        {/* Filters */}
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider', bgcolor: 'grey.50' }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                  label="Status"
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="sent">Sent</MenuItem>
                  <MenuItem value="failed">Failed</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Method</InputLabel>
                <Select
                  name="method"
                  value={filters.method}
                  onChange={handleFilterChange}
                  label="Method"
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="email">Email</MenuItem>
                  <MenuItem value="whatsapp">WhatsApp</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Button
                variant="outlined"
                onClick={clearFilters}
                startIcon={<FilterIcon />}
              >
                Clear Filters
              </Button>
            </Grid>
          </Grid>
        </Box>

        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" sx={{ p: 4 }}>
            <CircularProgress />
          </Box>
        ) : notifications.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <SendIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No notifications found
            </Typography>
            <Typography color="text.secondary">
              {Object.values(filters).some(f => f) 
                ? 'Try adjusting your filters or clear them to see all notifications.'
                : 'Notifications will appear here once they are sent.'
              }
            </Typography>
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Contact</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Method</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Sent At</TableCell>
                    <TableCell>Message</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {notifications.map((notification) => (
                    <TableRow key={notification._id}>
                      <TableCell>
                        <Typography variant="subtitle2">
                          {notification.contactId?.name || 'Unknown Contact'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getTypeLabel(notification.type)}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          {getMethodIcon(notification.method)}
                          <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                            {notification.method}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={notification.status}
                          color={getStatusColor(notification.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {notification.sentAt 
                            ? formatDate(notification.sentAt)
                            : 'Not sent'
                          }
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ maxWidth: 200 }}>
                          {notification.message}
                        </Typography>
                        {notification.error && (
                          <Typography variant="caption" color="error">
                            Error: {notification.error}
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            
            <TablePagination
              component="div"
              count={total}
              page={currentPage - 1}
              onPageChange={handlePageChange}
              rowsPerPage={10}
              rowsPerPageOptions={[10]}
            />
          </>
        )}
      </Paper>

      {/* Test Notification Dialog */}
      <Dialog
        open={openTestDialog}
        onClose={() => setOpenTestDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Send Test Notification</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Notification Method</InputLabel>
              <Select
                name="method"
                value={testNotification.method}
                onChange={handleTestNotificationChange}
                label="Notification Method"
              >
                <MenuItem value="email">Email</MenuItem>
                <MenuItem value="whatsapp">WhatsApp</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              fullWidth
              label="Custom Message (Optional)"
              name="message"
              value={testNotification.message}
              onChange={handleTestNotificationChange}
              multiline
              rows={3}
              placeholder="Leave blank for default test message"
            />
            
            <Alert severity="info" sx={{ mt: 2 }}>
              This will send a test notification to your registered {testNotification.method} address.
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenTestDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={sendTestNotification}
            variant="contained"
            disabled={sending}
            startIcon={sending ? <CircularProgress size={16} /> : <SendIcon />}
          >
            {sending ? 'Sending...' : 'Send Test'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Notifications;
