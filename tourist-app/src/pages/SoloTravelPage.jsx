import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    Container,
    Paper,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    CircularProgress,
    Card,
    CardContent
} from '@mui/material';
import {
    HealthAndSafety as SafetyIcon,
    Timer as TimerIcon,
    CheckCircle as CheckIcon,
    Cancel as CancelIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const SoloTravelPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [session, setSession] = useState(null);
    const [frequency, setFrequency] = useState(30);
    const [timeLeft, setTimeLeft] = useState(null);

    const touristId = localStorage.getItem('touristId');

    useEffect(() => {
        fetchSessionStatus();
    }, []);

    useEffect(() => {
        if (!session) return;

        // Immediate update to avoid 1s delay
        updateTimer();

        const interval = setInterval(updateTimer, 1000);
        return () => clearInterval(interval);
    }, [session]);

    const fetchSessionStatus = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/api/solo/status/${touristId}`);
            if (response.data.active) {
                setSession(response.data.session);
            } else {
                setSession(null);
            }
        } catch (error) {
            console.error('Error fetching status:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateTimer = () => {
        if (!session) return;

        const now = new Date().getTime();
        const due = new Date(session.next_check_in_due).getTime();
        const diff = due - now;

        if (diff < 0) {
            setTimeLeft('OVERDUE - PLEASE CHECK IN!');
        } else {
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);
            setTimeLeft(`${minutes}m ${seconds}s`);
        }
    };

    const startSession = async () => {
        setLoading(true);
        try {
            const response = await axios.post('http://localhost:5000/api/solo/start', {
                touristId,
                frequencyMinutes: frequency
            });
            setSession(response.data.data);
            fetchSessionStatus(); // Refresh to ensure sync
        } catch (error) {
            alert('Failed to start session: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    const checkIn = async () => {
        setLoading(true);
        try {
            // Get location
            navigator.geolocation.getCurrentPosition(async (position) => {
                const location = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                };

                await axios.post('http://localhost:5000/api/solo/check-in', {
                    sessionId: session.id,
                    location,
                    notes: "Manual check-in from app"
                });

                alert('✅ Checked in successfully!');
                fetchSessionStatus();
            }, (error) => {
                alert('Location required for check-in: ' + error.message);
                setLoading(false);
            });
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    const endSession = async () => {
        if (!window.confirm('Are you sure you want to end Solo Mode?')) return;

        setLoading(true);
        try {
            await axios.post('http://localhost:5000/api/solo/end', {
                sessionId: session.id
            });
            setSession(null);
            alert('Solo session ended.');
            navigate('/home');
        } catch (error) {
            alert('Error ending session');
        } finally {
            setLoading(false);
        }
    };

    if (loading && !session) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="sm" sx={{ mt: 4, pb: 4 }}>
            <Box sx={{ mb: 4, textAlign: 'center' }}>
                <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
                    Solo Traveller Mode
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Automated safety monitoring for solo trips
                </Typography>
            </Box>

            {!session ? (
                // START SESSION SCREEN
                <Paper elevation={3} sx={{ p: 4, borderRadius: 4, textAlign: 'center' }}>
                    <SafetyIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
                    <Typography variant="h6" gutterBottom>
                        Start Safety Monitoring
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 4 }}>
                        We will ask you to check in periodically. If you miss a check-in, we will alert the police and your emergency contacts.
                    </Typography>

                    <FormControl fullWidth sx={{ mb: 3 }}>
                        <InputLabel>Check-in Frequency</InputLabel>
                        <Select
                            value={frequency}
                            label="Check-in Frequency"
                            onChange={(e) => setFrequency(e.target.value)}
                        >
                            <MenuItem value={15}>Every 15 Minutes</MenuItem>
                            <MenuItem value={30}>Every 30 Minutes</MenuItem>
                            <MenuItem value={60}>Every 1 Hour</MenuItem>
                            <MenuItem value={120}>Every 2 Hours</MenuItem>
                        </Select>
                    </FormControl>

                    <Button
                        variant="contained"
                        size="large"
                        fullWidth
                        onClick={startSession}
                        sx={{ py: 2, borderRadius: 3, fontWeight: 'bold' }}
                    >
                        START SOLO SESSION
                    </Button>
                </Paper>
            ) : (
                // ACTIVE SESSION SCREEN
                <Box>
                    <Card sx={{
                        mb: 3,
                        bgcolor: timeLeft?.includes('OVERDUE') ? 'error.main' : 'primary.main',
                        color: 'white',
                        borderRadius: 4,
                        textAlign: 'center',
                        py: 3
                    }}>
                        <CardContent>
                            <Typography variant="h6" sx={{ opacity: 0.9 }}>
                                NEXT CHECK-IN DUE IN
                            </Typography>
                            <Typography variant="h2" fontWeight="bold" sx={{ my: 2 }}>
                                {timeLeft || '--:--'}
                            </Typography>
                            <TimerIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                        </CardContent>
                    </Card>

                    <Button
                        variant="contained"
                        color="success"
                        size="large"
                        fullWidth
                        onClick={checkIn}
                        startIcon={<CheckIcon />}
                        sx={{
                            py: 3,
                            mb: 2,
                            fontSize: '1.2rem',
                            borderRadius: 3,
                            boxShadow: '0 8px 20px rgba(76, 175, 80, 0.4)'
                        }}
                    >
                        I'M SAFE - CHECK IN
                    </Button>

                    <Button
                        variant="outlined"
                        color="error"
                        fullWidth
                        onClick={endSession}
                        startIcon={<CancelIcon />}
                        sx={{ py: 1.5, borderRadius: 3 }}
                    >
                        End Session
                    </Button>

                    <Typography variant="caption" display="block" textAlign="center" sx={{ mt: 3, color: 'text.secondary' }}>
                        Session ID: {session.id.split('-')[0]}...
                    </Typography>
                </Box>
            )}
        </Container>
    );
};

export default SoloTravelPage;
