import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  Container,
  Typography,
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Chip,
  Avatar,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Fab,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CakeOutlined as CakeIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  WhatsApp as WhatsAppIcon,
  // SMS removed
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { contactsAPI } from '../services/api';
import { formatDate, calculateAge, getDaysUntilBirthday, isBirthdayToday } from '../services/api';
import { toast } from 'react-toastify';

const Contacts = () => {
  const { token, loading: authLoading } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    birthDate: null,
    relationship: 'friend',
    notes: '',
    notificationMethods: {
      email: true,
      whatsapp: true,  // Default WhatsApp enabled, SMS removed
    },
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    // Only fetch data when auth is ready and we have a token
    if (!authLoading && token) {
      fetchContacts();
    }
  }, [authLoading, token]);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const response = await contactsAPI.getContacts();
      setContacts(response.data);
    } catch (error) {
      console.error('Error fetching contacts:', error);
      toast.error('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      birthDate: null,
      relationship: 'friend',
      notes: '',
      notificationMethods: {
        email: true,
        whatsapp: true,  // Default WhatsApp enabled, SMS removed
      },
    });
    setFormErrors({});
    setEditingContact(null);
  };

  const handleOpenDialog = (contact = null) => {
    if (contact) {
      setEditingContact(contact);
      setFormData({
        name: contact.name,
        email: contact.email || '',
        phone: contact.phone || '',
        birthDate: dayjs(contact.birthDate),
        relationship: contact.relationship || 'friend',
        notes: contact.notes || '',
        notificationMethods: contact.notificationMethods || {
          email: true,
          whatsapp: true,  // Default WhatsApp enabled, SMS removed
        },
      });
    } else {
      resetForm();
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    resetForm();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      birthDate: date,
    }));
    
    if (formErrors.birthDate) {
      setFormErrors(prev => ({
        ...prev,
        birthDate: '',
      }));
    }
  };

  const handleNotificationMethodChange = (e) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      notificationMethods: {
        ...prev.notificationMethods,
        [name]: checked,
      },
    }));
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }
    
    if (!formData.birthDate) {
      errors.birthDate = 'Birth date is required';
    } else if (formData.birthDate.isAfter(dayjs())) {
      errors.birthDate = 'Birth date cannot be in the future';
    }
    
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (formData.phone && !/^\+?\d{10,15}$/.test(formData.phone.replace(/\D/g, ''))) {
      errors.phone = 'Please enter a valid phone number';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      const contactData = {
        ...formData,
        birthDate: formData.birthDate.toDate(),
      };
      
      if (editingContact) {
        await contactsAPI.updateContact(editingContact._id, contactData);
        toast.success('Contact updated successfully!');
      } else {
        await contactsAPI.createContact(contactData);
        toast.success('Contact added successfully!');
      }
      
      fetchContacts();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving contact:', error);
      toast.error('Failed to save contact');
    }
  };

  const handleDeleteContact = async (contactId) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      try {
        await contactsAPI.deleteContact(contactId);
        toast.success('Contact deleted successfully!');
        fetchContacts();
      } catch (error) {
        console.error('Error deleting contact:', error);
        toast.error('Failed to delete contact');
      }
    }
  };

  const getBirthdayStatus = (contact) => {
    if (isBirthdayToday(contact.birthDate)) {
      return { label: 'Today!', color: 'error' };
    }
    
    const days = getDaysUntilBirthday(contact.birthDate);
    if (days <= 3) {
      return { label: `${days} days`, color: 'warning' };
    }
    
    return { label: `${days} days`, color: 'default' };
  };

  const getNotificationIcons = (notificationMethods) => {
    const icons = [];
    if (notificationMethods.email) icons.push(<EmailIcon key="email" fontSize="small" />);
    if (notificationMethods.whatsapp) icons.push(<WhatsAppIcon key="whatsapp" fontSize="small" />);
    return icons;
  };

  if (loading) {
    return (
      <Container>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Container maxWidth="lg">
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Contacts
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your birthday contacts and notification preferences.
          </Typography>
        </Box>

        <Paper>
          <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h6">
                Your Contacts ({contacts.length})
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog()}
              >
                Add Contact
              </Button>
            </Box>
          </Box>

          {contacts.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <CakeIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No contacts yet
              </Typography>
              <Typography color="text.secondary" paragraph>
                Add your first contact to start receiving birthday reminders!
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog()}
              >
                Add Your First Contact
              </Button>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Contact</TableCell>
                    <TableCell>Birthday</TableCell>
                    <TableCell>Age</TableCell>
                    <TableCell>Next Birthday</TableCell>
                    <TableCell>Notifications</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {contacts.map((contact) => {
                    const birthdayStatus = getBirthdayStatus(contact);
                    const age = calculateAge(contact.birthDate);
                    
                    return (
                      <TableRow key={contact._id}>
                        <TableCell>
                          <Box display="flex" alignItems="center">
                            <Avatar sx={{ mr: 2, bgcolor: isBirthdayToday(contact.birthDate) ? 'error.main' : 'primary.main' }}>
                              {contact.name.charAt(0).toUpperCase()}
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle1">
                                {contact.name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {contact.relationship || 'Contact'}
                              </Typography>
                              {contact.email && (
                                <Typography variant="caption" color="text.secondary">
                                  {contact.email}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          {formatDate(contact.birthDate)}
                        </TableCell>
                        <TableCell>
                          {age}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={birthdayStatus.label}
                            color={birthdayStatus.color}
                            size="small"
                            icon={isBirthdayToday(contact.birthDate) ? <CakeIcon /> : undefined}
                          />
                        </TableCell>
                        <TableCell>
                          <Box display="flex" gap={0.5}>
                            {getNotificationIcons(contact.notificationMethods)}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => handleOpenDialog(contact)}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteContact(contact._id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>

        {/* Add/Edit Contact Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            {editingContact ? 'Edit Contact' : 'Add New Contact'}
          </DialogTitle>
          <form onSubmit={handleSubmit}>
            <DialogContent>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    error={!!formErrors.name}
                    helperText={formErrors.name}
                    required
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email (Optional)"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    error={!!formErrors.email}
                    helperText={formErrors.email || "For your reference only"}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Phone (Optional)"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    error={!!formErrors.phone}
                    helperText={formErrors.phone || "For your reference only"}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <DatePicker
                    label="Birth Date"
                    value={formData.birthDate}
                    onChange={handleDateChange}
                    maxDate={dayjs()}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!formErrors.birthDate,
                        helperText: formErrors.birthDate,
                        required: true,
                      },
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Relationship</InputLabel>
                    <Select
                      name="relationship"
                      value={formData.relationship}
                      onChange={handleChange}
                      label="Relationship"
                    >
                      <MenuItem value="family">Family</MenuItem>
                      <MenuItem value="friend">Friend</MenuItem>
                      <MenuItem value="colleague">Colleague</MenuItem>
                      <MenuItem value="other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    multiline
                    rows={2}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <Typography variant="subtitle2" gutterBottom>
                    Notification Preferences (for YOU to receive reminders)
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                    Choose how you want to be reminded about this person's birthday. 
                    Notifications will be sent to YOUR phone/email, not theirs.
                  </Typography>
                  <FormGroup>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.notificationMethods.email}
                          onChange={handleNotificationMethodChange}
                          name="email"
                        />
                      }
                      label="Get email reminders for this contact"
                    />
                    {/* SMS removed - WhatsApp only */}
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.notificationMethods.whatsapp}
                          onChange={handleNotificationMethodChange}
                          name="whatsapp"
                        />
                      }
                      label="Get WhatsApp reminders for this contact"
                    />
                  </FormGroup>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit" variant="contained">
                {editingContact ? 'Update' : 'Add'} Contact
              </Button>
            </DialogActions>
          </form>
        </Dialog>

        {/* Floating Action Button for mobile */}
        <Fab
          color="primary"
          aria-label="add contact"
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
            display: { xs: 'flex', sm: 'none' },
          }}
          onClick={() => handleOpenDialog()}
        >
          <AddIcon />
        </Fab>
      </Container>
    </LocalizationProvider>
  );
};

export default Contacts;
