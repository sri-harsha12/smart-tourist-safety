import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    TextField,
    Button,
    Paper,
    Stepper,
    Step,
    StepLabel,
    Grid,
    MenuItem,
    Alert,
    CircularProgress
} from '@mui/material';
import axios from 'axios';

const countries = [
    'United States', 'United Kingdom', 'Canada', 'Australia', 'Germany',
    'France', 'Japan', 'China', 'India', 'Brazil', 'Other'
];

const RegisterPage = () => {
    const navigate = useNavigate();
    const [activeStep, setActiveStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        // Personal Info
        name: '',
        nationality: '',
        passport_number: '',
        phone: '',
        email: '',

        // Travel Info
        arrival_date: '',
        departure_date: '',
        hotel_name: '',
        hotel_address: '',

        // Emergency Contact
        emergency_name: '',
        emergency_relationship: '',
        emergency_phone: '',
        emergency_email: ''
    });

    const steps = ['Personal Information', 'Travel Details', 'Emergency Contact'];

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
    };

    const handleNext = () => {
        // Validation for each step
        if (activeStep === 0) {
            if (!formData.name || !formData.nationality || !formData.passport_number || !formData.phone || !formData.email) {
                setError('Please fill all required fields');
                return;
            }
        } else if (activeStep === 1) {
            if (!formData.arrival_date || !formData.departure_date) {
                setError('Please fill all required fields');
                return;
            }
        } else if (activeStep === 2) {
            if (!formData.emergency_name || !formData.emergency_phone) {
                setError('Please fill all required fields');
                return;
            }
        }

        setActiveStep((prev) => prev + 1);
    };

    const handleBack = () => {
        setActiveStep((prev) => prev - 1);
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            // Prepare data for API (match backend field names)
            const registrationData = {
                blockchainHash: `TEMP_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, // Temporary hash
                name: formData.name,
                nationality: formData.nationality,
                passportNumber: formData.passport_number,
                email: formData.email,
                phone: formData.phone,
                arrivalDate: formData.arrival_date,
                departureDate: formData.departure_date,
                accommodation: formData.hotel_name ? `${formData.hotel_name}, ${formData.hotel_address}` : null,
                emergencyContacts: [
                    {
                        name: formData.emergency_name,
                        relationship: formData.emergency_relationship || 'Other',
                        phone: formData.emergency_phone,
                        email: formData.emergency_email || undefined
                    }
                ]
            };

            // Register tourist
            const response = await axios.post('http://localhost:5000/api/tourists/register', registrationData);

            // Save tourist data to localStorage
            localStorage.setItem('touristData', JSON.stringify(response.data.data));
            localStorage.setItem('touristId', response.data.data.id);

            // Save token if present
            if (response.data.token) {
                console.log('✅ Saving token to localStorage');
                localStorage.setItem('token', response.data.token);
            } else {
                console.warn('❌ No token received in registration response');
            }

            // Show success and reload page
            alert('✅ Registration Successful!\n\nWelcome to India! Your digital tourist ID has been created.');
            navigate('/home');

        } catch (err) {
            console.error('Registration error:', err);

            let errorMessage = 'Registration failed. Please try again.';

            if (err.response?.data) {
                if (err.response.data.errors && Array.isArray(err.response.data.errors)) {
                    // Joi validation errors
                    errorMessage = err.response.data.errors.join('\n');
                } else if (err.response.data.message) {
                    // Generic message
                    errorMessage = err.response.data.message;
                }
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };


    const renderStepContent = (step) => {
        switch (step) {
            case 0:
                return (
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                required
                                label="Full Name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="As per passport"
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                required
                                select
                                label="Nationality"
                                name="nationality"
                                value={formData.nationality}
                                onChange={handleChange}
                            >
                                {countries.map((country) => (
                                    <MenuItem key={country} value={country}>
                                        {country}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                required
                                label="Passport Number"
                                name="passport_number"
                                value={formData.passport_number}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                required
                                label="Phone Number"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="+91 9876543210"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                required
                                type="email"
                                label="Email Address"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </Grid>
                    </Grid>
                );

            case 1:
                return (
                    <Grid container spacing={3}>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                required
                                type="date"
                                label="Arrival Date"
                                name="arrival_date"
                                value={formData.arrival_date}
                                onChange={handleChange}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                required
                                type="date"
                                label="Departure Date"
                                name="departure_date"
                                value={formData.departure_date}
                                onChange={handleChange}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Hotel/Accommodation Name"
                                name="hotel_name"
                                value={formData.hotel_name}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                multiline
                                rows={2}
                                label="Hotel Address"
                                name="hotel_address"
                                value={formData.hotel_address}
                                onChange={handleChange}
                            />
                        </Grid>
                    </Grid>
                );

            case 2:
                return (
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                This person will be notified in case of emergency
                            </Typography>
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                required
                                label="Emergency Contact Name"
                                name="emergency_name"
                                value={formData.emergency_name}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Relationship"
                                name="emergency_relationship"
                                value={formData.emergency_relationship}
                                onChange={handleChange}
                                placeholder="e.g., Spouse, Parent, Friend"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                required
                                label="Emergency Contact Phone"
                                name="emergency_phone"
                                value={formData.emergency_phone}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                type="email"
                                label="Emergency Contact Email"
                                name="emergency_email"
                                value={formData.emergency_email}
                                onChange={handleChange}
                            />
                        </Grid>
                    </Grid>
                );

            default:
                return null;
        }
    };

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'transparent', py: 4 }}>
            <Container maxWidth="md">
                <Paper sx={{ p: 4 }}>
                    <Typography variant="h4" fontWeight="bold" gutterBottom textAlign="center">
                        Tourist Registration
                    </Typography>
                    <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
                        Register with India's Tourist Safety System
                    </Typography>

                    <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                        {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>

                    {error && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {error}
                        </Alert>
                    )}

                    {renderStepContent(activeStep)}

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                        <Button
                            disabled={activeStep === 0}
                            onClick={handleBack}
                        >
                            Back
                        </Button>

                        {activeStep === steps.length - 1 ? (
                            <Button
                                variant="contained"
                                onClick={handleSubmit}
                                disabled={loading}
                            >
                                {loading ? <CircularProgress size={24} /> : 'Complete Registration'}
                            </Button>
                        ) : (
                            <Button
                                variant="contained"
                                onClick={handleNext}
                            >
                                Next
                            </Button>
                        )}
                    </Box>
                </Paper>

                <Box sx={{ mt: 3, textAlign: 'center' }}>
                    <Button color="secondary" onClick={() => navigate('/volunteer')}>
                        Are you a local volunteer? Login here
                    </Button>
                </Box>
            </Container>
        </Box>
    );
};

export default RegisterPage;
