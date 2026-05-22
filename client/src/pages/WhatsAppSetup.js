import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Button,
  Alert,
  Chip,
  CircularProgress,
} from '@mui/material';
import {
  WhatsApp as WhatsAppIcon,
  CheckCircle as CheckIcon,
  Launch as LaunchIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';

const WhatsAppSetup = () => {
  const navigate = useNavigate();
  const { user, completeWhatsAppSetup } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);

  // Redirect if user doesn't need WhatsApp setup
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (!user.notificationPreferences?.whatsapp || user.whatsappSetup?.isCompleted) {
      navigate('/');
      return;
    }
  }, [user, navigate]);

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
        navigate('/');
      }
    } catch (error) {
      console.error('Error completing WhatsApp setup:', error);
      toast.error('Failed to complete setup. Please try again.');
    } finally {
      setIsCompleting(false);
    }
  };

  const handleSkip = () => {
    navigate('/');
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <Container component="main" maxWidth="md">
      <Box
        sx={{
          marginTop: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper
          elevation={3}
          sx={{
            padding: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%',
          }}
        >
          {/* Header */}
          <Box display="flex" alignItems="center" gap={2} mb={3}>
            <WhatsAppIcon sx={{ color: '#25D366', fontSize: 48 }} />
            <Box>
              <Typography variant="h4" component="h1" gutterBottom>
                Setup WhatsApp Notifications
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Welcome, {user.name}! Let's activate your WhatsApp notifications.
              </Typography>
            </Box>
          </Box>

          <Alert severity="info" sx={{ mb: 4, width: '100%' }}>
            <Typography variant="body1">
              Complete this one-time setup to receive birthday notifications on WhatsApp! 📱
              This connects you to our free Twilio WhatsApp sandbox.
            </Typography>
          </Alert>

          {/* Stepper */}
          <Box sx={{ width: '100%', maxWidth: 600 }}>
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
                            p: 3, 
                            backgroundColor: '#f0f9ff',
                            border: '2px solid #25D366',
                            textAlign: 'center'
                          }}
                        >
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Pre-filled message that will be sent:
                          </Typography>
                          <Chip 
                            label="join able-flow" 
                            sx={{ 
                              backgroundColor: '#25D366', 
                              color: 'white',
                              fontWeight: 'bold',
                              fontSize: '1.1rem',
                              padding: '8px 16px'
                            }} 
                          />
                        </Paper>
                        
                        <Button
                          variant="contained"
                          size="large"
                          startIcon={<WhatsAppIcon />}
                          endIcon={<LaunchIcon />}
                          onClick={() => {
                            window.open(generateWhatsAppLink(), '_blank');
                            // Auto-advance to next step after clicking
                            setTimeout(() => handleNext(), 1000);
                          }}
                          sx={{
                            mt: 3,
                            backgroundColor: '#25D366',
                            color: 'white',
                            py: 1.5,
                            fontSize: '1.1rem',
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
                      <Alert severity="success" icon={<CheckIcon />} sx={{ mb: 2 }}>
                        <Typography variant="body1">
                          Great! Once you send the message, you'll receive a confirmation from WhatsApp.
                          You should see a reply saying you've joined the sandbox.
                        </Typography>
                      </Alert>
                    )}
                    
                    {index === 2 && (
                      <Alert severity="warning" sx={{ mb: 2 }}>
                        <Typography variant="body1">
                          Perfect! Click "Complete Setup" below to finish the process and receive your welcome messages!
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
                            endIcon={<ArrowForwardIcon />}
                          >
                            Next Step
                          </Button>
                        ) : (
                          <Button
                            variant="contained"
                            onClick={handleCompleteSetup}
                            disabled={isCompleting}
                            startIcon={isCompleting ? <CircularProgress size={20} /> : <CheckIcon />}
                            sx={{ mt: 1, mr: 1 }}
                            size="large"
                          >
                            {isCompleting ? 'Completing Setup...' : 'Complete Setup & Continue'}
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
          </Box>

          {/* Skip Option */}
          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              You can always set this up later from your profile settings.
            </Typography>
            <Button 
              onClick={handleSkip} 
              color="secondary" 
              variant="outlined"
              sx={{ mt: 1 }}
            >
              Skip for Now
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default WhatsAppSetup;
