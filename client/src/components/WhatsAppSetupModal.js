import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Paper,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  WhatsApp as WhatsAppIcon,
  CheckCircle as CheckIcon,
  Launch as LaunchIcon,
} from '@mui/icons-material';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';

const WhatsAppSetupModal = ({ open, onClose, user, onSetupComplete }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);

  const steps = [
    {
      label: 'Open WhatsApp',
      description: 'Click the button below to open WhatsApp with the pre-filled message.',
    },
    {
      label: 'Send the Message',
      description: 'Send the message "join able-flow" to activate your notifications.',
    },
    {
      label: 'Complete Setup',
      description: 'Confirm that you\'ve sent the message to finish your setup.',
    },
  ];

  const generateWhatsAppLink = () => {
    const message = encodeURIComponent('join able-flow');
    const phoneNumber = '+14155238886'; // Twilio Sandbox WhatsApp number
    return `https://wa.me/${phoneNumber}?text=${message}`;
  };

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleCompleteSetup = async () => {
    try {
      setIsCompleting(true);
      const response = await authAPI.completeWhatsAppSetup();
      
      if (response.data.success) {
        toast.success('🎉 WhatsApp setup completed! Welcome notifications sent!');
        onSetupComplete(response.data.user);
        onClose();
      }
    } catch (error) {
      console.error('Error completing WhatsApp setup:', error);
      toast.error('Failed to complete setup. Please try again.');
    } finally {
      setIsCompleting(false);
    }
  };

  const handleSkip = () => {
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      disableEscapeKeyDown
    >
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={2}>
          <WhatsAppIcon sx={{ color: '#25D366', fontSize: 32 }} />
          <Typography variant="h5">
            Setup WhatsApp Notifications
          </Typography>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="body2">
            Complete this one-time setup to receive birthday notifications on WhatsApp! 📱
          </Typography>
        </Alert>

        <Stepper activeStep={activeStep} orientation="vertical">
          {steps.map((step, index) => (
            <Step key={step.label}>
              <StepLabel>
                <Typography variant="h6">{step.label}</Typography>
              </StepLabel>
              <StepContent>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {step.description}
                </Typography>
                
                {index === 0 && (
                  <Box sx={{ mb: 2 }}>
                    <Paper 
                      elevation={2} 
                      sx={{ 
                        p: 2, 
                        backgroundColor: '#f0f9ff',
                        border: '2px solid #25D366'
                      }}
                    >
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Pre-filled message:
                      </Typography>
                      <Chip 
                        label="join able-flow" 
                        sx={{ 
                          backgroundColor: '#25D366', 
                          color: 'white',
                          fontWeight: 'bold',
                          fontSize: '1rem'
                        }} 
                      />
                    </Paper>
                    
                    <Button
                      variant="contained"
                      size="large"
                      startIcon={<WhatsAppIcon />}
                      endIcon={<LaunchIcon />}
                      onClick={() => window.open(generateWhatsAppLink(), '_blank')}
                      sx={{
                        mt: 2,
                        backgroundColor: '#25D366',
                        color: 'white',
                        '&:hover': {
                          backgroundColor: '#128C7E',
                        },
                      }}
                      fullWidth
                    >
                      Open WhatsApp & Send Message
                    </Button>
                  </Box>
                )}
                
                {index === 1 && (
                  <Alert severity="success" icon={<CheckIcon />}>
                    <Typography variant="body2">
                      Great! Once you send the message, you'll receive a confirmation from WhatsApp.
                      Then click "Next" to continue.
                    </Typography>
                  </Alert>
                )}
                
                {index === 2 && (
                  <Alert severity="warning">
                    <Typography variant="body2">
                      Click "Complete Setup" below to finish the process and receive your welcome messages!
                    </Typography>
                  </Alert>
                )}
                
                <Box sx={{ mb: 1, mt: 2 }}>
                  <div>
                    {index < steps.length - 1 ? (
                      <Button
                        variant="contained"
                        onClick={handleNext}
                        sx={{ mt: 1, mr: 1 }}
                      >
                        Next
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        onClick={handleCompleteSetup}
                        disabled={isCompleting}
                        startIcon={isCompleting ? <CircularProgress size={20} /> : <CheckIcon />}
                        sx={{ mt: 1, mr: 1 }}
                      >
                        {isCompleting ? 'Completing...' : 'Complete Setup'}
                      </Button>
                    )}
                    {index > 0 && (
                      <Button
                        disabled={activeStep === 0}
                        onClick={handleBack}
                        sx={{ mt: 1, mr: 1 }}
                      >
                        Back
                      </Button>
                    )}
                  </div>
                </Box>
              </StepContent>
            </Step>
          ))}
        </Stepper>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={handleSkip} color="secondary">
          Skip for Now
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default WhatsAppSetupModal;
