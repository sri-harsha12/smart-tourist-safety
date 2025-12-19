import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Container,
    Paper,
    TextField,
    Button,
    Grid,
    Alert,
    CircularProgress,
    Card,
    CardContent,
    Switch,
    FormControlLabel,
    Chip,
    Tabs,
    Tab
} from '@mui/material';
import {
    VolunteerActivism,
    LocationOn,
    Phone,
    Person,
    CheckCircle,
    Warning
} from '@mui/icons-material';
import axios from 'axios';

const VolunteerPage = () => {
    const [token, setToken] = useState(localStorage.getItem('volunteerToken'));
    const [volunteer, setVolunteer] = useState(JSON.parse(localStorage.getItem('volunteerData') || 'null'));
    const [loading, setLoading] = useState(false);
    const [alerts, setAlerts] = useState([]);

    // Auth State
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ name: '', phone: '', password: '', email: '' });
    const [authError, setAuthError] = useState('');

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    // Effects
    useEffect(() => {
        let interval;
        if (token && volunteer) {
            // Heartbeat & Poll Alerts
            updateHeartbeat();
            fetchAlerts();
            interval = setInterval(() => {
                updateHeartbeat();
                fetchAlerts();
            }, 10000);
        }
        return () => clearInterval(interval);
    }, [token, volunteer?.status]);

    const updateHeartbeat = async () => {
        if (!navigator.geolocation) return;

        navigator.geolocation.getCurrentPosition(async (pos) => {
            try {
                await axios.post(`${API_URL}/volunteers/heartbeat`, {
                    volunteerId: volunteer.id,
                    status: volunteer.status,
                    latitude: pos.coords.latitude,
                    longitude: pos.coords.longitude
                });
            } catch (e) {
                console.error("Heartbeat failed", e);
            }
        });
    };

    const fetchAlerts = async () => {
        try {
            const res = await axios.get(`${API_URL}/volunteers/nearby-alerts/${volunteer.id}`);
            if (res.data.success) {
                setAlerts(res.data.alerts);
            }
        } catch (e) {
            console.error("Fetch alerts failed", e);
        }
    };

    const handleAuth = async (e) => {
        e.preventDefault();
        setLoading(true);
        setAuthError('');

        try {
            const endpoint = isLogin ? '/volunteers/login' : '/volunteers/register';
            const res = await axios.post(`${API_URL}${endpoint}`, formData);

            if (res.data.success) {
                if (isLogin) {
                    const { token, volunteer } = res.data;
                    localStorage.setItem('volunteerToken', token);
                    localStorage.setItem('volunteerData', JSON.stringify(volunteer));
                    setToken(token);
                    setVolunteer(volunteer);
                    // Enable online by default on login? No, let user choose.
                } else {
                    alert("Registration successful! Please login.");
                    setIsLogin(true);
                }
            }
        } catch (err) {
            setAuthError(err.response?.data?.message || "Authentication failed");
        } finally {
            setLoading(false);
        }
    };

    const toggleStatus = () => {
        const newStatus = volunteer.status === 'AVAILABLE' ? 'OFFLINE' : 'AVAILABLE';
        const updated = { ...volunteer, status: newStatus };
        setVolunteer(updated);
        localStorage.setItem('volunteerData', JSON.stringify(updated));
        // Heartbeat will sync this shortly
    };

    const acceptAlert = async (alertId) => {
        try {
            await axios.post(`${API_URL}/volunteers/accept`, {
                volunteerId: volunteer.id,
                alertId
            });
            alert("Mission Accepted! Thank you for your service.");
            fetchAlerts(); // Refresh
        } catch (e) {
            alert("Failed to accept mission: " + e.message);
        }
    };

    // Render Login/Register
    if (!token) {
        return (
            <Container maxWidth="xs" sx={{ mt: 8 }}>
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                    <VolunteerActivism sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
                    <Typography variant="h5" fontWeight="bold" gutterBottom>Volunteer Corps</Typography>
                    <Typography color="text.secondary" paragraph>
                        Join the community safety network.
                    </Typography>

                    <Tabs value={isLogin ? 0 : 1} onChange={(e, v) => setIsLogin(v === 0)} centered sx={{ mb: 2 }}>
                        <Tab label="Login" />
                        <Tab label="Register" />
                    </Tabs>

                    <form onSubmit={handleAuth}>
                        {!isLogin && (
                            <TextField
                                fullWidth margin="normal" label="Full Name" required
                                value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                            />
                        )}
                        <TextField
                            fullWidth margin="normal" label="Phone Number" required
                            value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        />
                        {!isLogin && (
                            <TextField
                                fullWidth margin="normal" label="Email (Optional)"
                                value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                            />
                        )}
                        <TextField
                            fullWidth margin="normal" label="Password" type="password" required
                            value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })}
                        />

                        {authError && <Alert severity="error" sx={{ mt: 2 }}>{authError}</Alert>}

                        <Button
                            fullWidth variant="contained" type="submit" size="large" sx={{ mt: 3 }}
                            disabled={loading}
                        >
                            {loading ? <CircularProgress size={24} /> : (isLogin ? "Login to Volunteer" : "Sign Up")}
                        </Button>
                    </form>
                </Paper>
            </Container>
        );
    }

    // Render Dashboard
    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            <Paper sx={{ p: 3, mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h6" fontWeight="bold">{volunteer.name}</Typography>
                    <Chip
                        label={volunteer.status}
                        color={volunteer.status === 'AVAILABLE' ? "success" : "default"}
                        size="small"
                    />
                </Box>
                <FormControlLabel
                    control={<Switch checked={volunteer.status === 'AVAILABLE'} onChange={toggleStatus} />}
                    label="Go Online"
                />
            </Paper>

            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Warning color="error" /> Nearby Emergencies
            </Typography>

            {volunteer.status === 'OFFLINE' ? (
                <Alert severity="info" sx={{ mb: 2 }}>You are offline. Go online to receive alerts.</Alert>
            ) : alerts.length === 0 ? (
                <Card sx={{ textAlign: 'center', p: 4, bgcolor: '#f5f5f5' }}>
                    <CheckCircle color="success" sx={{ fontSize: 40, mb: 1 }} />
                    <Typography>No active alerts nearby. Area is safe.</Typography>
                    <Typography variant="caption" display="block" sx={{ mt: 1 }}>Scanning...</Typography>
                </Card>
            ) : (
                <Grid container spacing={2}>
                    {alerts.map(alert => (
                        <Grid item xs={12} key={alert.id}>
                            <Card sx={{ borderLeft: '6px solid #ef4444' }}>
                                <CardContent>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                        <Typography variant="subtitle1" fontWeight="bold" color="error">
                                            {alert.type}
                                        </Typography>
                                        <Typography variant="caption">{new Date(alert.created_at).toLocaleTimeString()}</Typography>
                                    </Box>
                                    <Typography variant="body2" gutterBottom>
                                        Tourist: {alert.tourist_name}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <LocationOn fontSize="small" /> ~2.5 km away (Estimated)
                                    </Typography>

                                    <Button
                                        variant="contained"
                                        color="error"
                                        fullWidth
                                        sx={{ mt: 2 }}
                                        onClick={() => acceptAlert(alert.id)}
                                    >
                                        I Can Help
                                    </Button>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}
        </Container>
    );
};

export default VolunteerPage;
