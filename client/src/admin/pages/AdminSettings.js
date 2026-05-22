import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Divider,
  Alert,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
} from '@mui/material';
import {
  Save as SaveIcon,
  Refresh as RefreshIcon,
  Security as SecurityIcon,
  Email as EmailIcon,
  WhatsApp as WhatsAppIcon,
  Storage as StorageIcon,
  Backup as BackupIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
} from '@mui/icons-material';

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [settings, setSettings] = useState({
    // General Settings
    siteName: 'Birthday Reminder',
    siteDescription: 'Never miss a birthday again!',
    maintenanceMode: false,
    registrationEnabled: true,
    emailVerificationRequired: true,
    
    // Notification Settings
    emailNotificationsEnabled: true,
    whatsappNotificationsEnabled: true,
    notificationRetryLimit: 3,
    dailyNotificationLimit: 1000,
    
    // Security Settings
    sessionTimeout: 30,
    passwordMinLength: 8,
    requireStrongPassword: true,
    enableTwoFactor: false,
    maxLoginAttempts: 5,
    lockoutDuration: 15,
    
    // API Settings
    rateLimitPerMinute: 100,
    apiKeyExpiration: 365,
    enableApiLogs: true,
  });

  const [backups, setBackups] = useState([
    { id: 1, name: 'Daily Backup - 2024-08-25', size: '245 MB', date: '2024-08-25 02:00:00', status: 'completed' },
    { id: 2, name: 'Daily Backup - 2024-08-24', size: '243 MB', date: '2024-08-24 02:00:00', status: 'completed' },
    { id: 3, name: 'Manual Backup - 2024-08-23', size: '240 MB', date: '2024-08-23 14:30:00', status: 'completed' },
  ]);

  const [saveStatus, setSaveStatus] = useState('');
  const [openBackupDialog, setOpenBackupDialog] = useState(false);

  const handleSettingChange = (category, setting, value) => {
    setSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const handleSaveSettings = () => {
    // Simulate API call
    setSaveStatus('saving');
    setTimeout(() => {
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(''), 3000);
    }, 1000);
  };

  const handleCreateBackup = () => {
    const newBackup = {
      id: backups.length + 1,
      name: `Manual Backup - ${new Date().toISOString().split('T')[0]}`,
      size: '248 MB',
      date: new Date().toISOString().replace('T', ' ').substring(0, 19),
      status: 'in_progress'
    };
    
    setBackups(prev => [newBackup, ...prev]);
    setOpenBackupDialog(false);
    
    // Simulate backup completion
    setTimeout(() => {
      setBackups(prev => prev.map(backup => 
        backup.id === newBackup.id ? { ...backup, status: 'completed' } : backup
      ));
    }, 3000);
  };

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          System Settings
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Configure system-wide settings and preferences.
        </Typography>
      </Box>

      {saveStatus && (
        <Alert 
          severity={saveStatus === 'success' ? 'success' : 'info'} 
          sx={{ mb: 3 }}
        >
          {saveStatus === 'saving' ? 'Saving settings...' : 'Settings saved successfully!'}
        </Alert>
      )}

      <Paper>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
          <Tab label="General" />
          <Tab label="Notifications" />
          <Tab label="Security" />
          <Tab label="API & Performance" />
          <Tab label="Backup & Storage" />
        </Tabs>

        {/* General Settings */}
        <TabPanel value={activeTab} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Site Configuration" />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Site Name"
                        value={settings.siteName}
                        onChange={(e) => handleSettingChange('general', 'siteName', e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Site Description"
                        multiline
                        rows={3}
                        value={settings.siteDescription}
                        onChange={(e) => handleSettingChange('general', 'siteDescription', e.target.value)}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="System Status" />
                <CardContent>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.maintenanceMode}
                        onChange={(e) => handleSettingChange('general', 'maintenanceMode', e.target.checked)}
                        color="warning"
                      />
                    }
                    label="Maintenance Mode"
                  />
                  <Typography variant="caption" display="block" color="text.secondary">
                    Temporarily disable the site for maintenance
                  </Typography>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.registrationEnabled}
                        onChange={(e) => handleSettingChange('general', 'registrationEnabled', e.target.checked)}
                      />
                    }
                    label="User Registration"
                  />
                  <Typography variant="caption" display="block" color="text.secondary">
                    Allow new users to register
                  </Typography>
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.emailVerificationRequired}
                        onChange={(e) => handleSettingChange('general', 'emailVerificationRequired', e.target.checked)}
                      />
                    }
                    label="Email Verification Required"
                  />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Notifications Settings */}
        <TabPanel value={activeTab} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Notification Services" avatar={<EmailIcon />} />
                <CardContent>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.emailNotificationsEnabled}
                        onChange={(e) => handleSettingChange('notifications', 'emailNotificationsEnabled', e.target.checked)}
                      />
                    }
                    label="Email Notifications"
                  />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.whatsappNotificationsEnabled}
                        onChange={(e) => handleSettingChange('notifications', 'whatsappNotificationsEnabled', e.target.checked)}
                      />
                    }
                    label="WhatsApp Notifications"
                  />
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Notification Limits" />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Retry Limit"
                        type="number"
                        value={settings.notificationRetryLimit}
                        onChange={(e) => handleSettingChange('notifications', 'notificationRetryLimit', parseInt(e.target.value))}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Daily Limit"
                        type="number"
                        value={settings.dailyNotificationLimit}
                        onChange={(e) => handleSettingChange('notifications', 'dailyNotificationLimit', parseInt(e.target.value))}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Security Settings */}
        <TabPanel value={activeTab} index={2}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Authentication" avatar={<SecurityIcon />} />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Session Timeout (minutes)"
                        type="number"
                        value={settings.sessionTimeout}
                        onChange={(e) => handleSettingChange('security', 'sessionTimeout', parseInt(e.target.value))}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Password Minimum Length"
                        type="number"
                        value={settings.passwordMinLength}
                        onChange={(e) => handleSettingChange('security', 'passwordMinLength', parseInt(e.target.value))}
                      />
                    </Grid>
                  </Grid>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.requireStrongPassword}
                        onChange={(e) => handleSettingChange('security', 'requireStrongPassword', e.target.checked)}
                      />
                    }
                    label="Require Strong Passwords"
                  />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.enableTwoFactor}
                        onChange={(e) => handleSettingChange('security', 'enableTwoFactor', e.target.checked)}
                      />
                    }
                    label="Enable Two-Factor Authentication"
                  />
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Account Protection" />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Max Login Attempts"
                        type="number"
                        value={settings.maxLoginAttempts}
                        onChange={(e) => handleSettingChange('security', 'maxLoginAttempts', parseInt(e.target.value))}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Lockout Duration (minutes)"
                        type="number"
                        value={settings.lockoutDuration}
                        onChange={(e) => handleSettingChange('security', 'lockoutDuration', parseInt(e.target.value))}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* API & Performance Settings */}
        <TabPanel value={activeTab} index={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="API Configuration" />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Rate Limit (requests per minute)"
                        type="number"
                        value={settings.rateLimitPerMinute}
                        onChange={(e) => handleSettingChange('api', 'rateLimitPerMinute', parseInt(e.target.value))}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="API Key Expiration (days)"
                        type="number"
                        value={settings.apiKeyExpiration}
                        onChange={(e) => handleSettingChange('api', 'apiKeyExpiration', parseInt(e.target.value))}
                      />
                    </Grid>
                  </Grid>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.enableApiLogs}
                        onChange={(e) => handleSettingChange('api', 'enableApiLogs', e.target.checked)}
                      />
                    }
                    label="Enable API Logging"
                  />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Backup & Storage Settings */}
        <TabPanel value={activeTab} index={4}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card>
                <CardHeader 
                  title="Backup Management" 
                  avatar={<BackupIcon />}
                  action={
                    <Button
                      variant="contained"
                      onClick={() => setOpenBackupDialog(true)}
                      startIcon={<BackupIcon />}
                    >
                      Create Backup
                    </Button>
                  }
                />
                <CardContent>
                  <List>
                    {backups.map((backup) => (
                      <ListItem key={backup.id}>
                        <ListItemText
                          primary={backup.name}
                          secondary={`${backup.size} • ${backup.date}`}
                        />
                        <Chip
                          label={backup.status}
                          color={backup.status === 'completed' ? 'success' : 'warning'}
                          size="small"
                          sx={{ mr: 1 }}
                        />
                        <ListItemSecondaryAction>
                          <IconButton edge="end">
                            <DeleteIcon />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        <Box sx={{ p: 3, borderTop: 1, borderColor: 'divider' }}>
          <Box display="flex" gap={2}>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSaveSettings}
              disabled={saveStatus === 'saving'}
            >
              {saveStatus === 'saving' ? 'Saving...' : 'Save Settings'}
            </Button>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={() => window.location.reload()}
            >
              Reset to Defaults
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Create Backup Dialog */}
      <Dialog open={openBackupDialog} onClose={() => setOpenBackupDialog(false)}>
        <DialogTitle>Create System Backup</DialogTitle>
        <DialogContent>
          <Typography>
            This will create a full backup of the system including database, user data, and configurations.
            The backup process may take several minutes to complete.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenBackupDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateBackup}>
            Create Backup
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminSettings;
