import React, { useState } from 'react';
import {
    Box,
    Container,
    Typography,
    TextField,
    Button,
    Card,
    CardContent,
    Alert,
    CircularProgress,
    Chip,
    List,
    ListItem,
    ListItemIcon,
    ListItemText
} from '@mui/material';
import {
    Navigation as NavigationIcon,
    MyLocation as MyLocationIcon,
    LocationOn as LocationOnIcon,
    Warning as WarningIcon,
    CheckCircle as CheckCircleIcon,
    DirectionsWalk,
    DirectionsCar,
    DirectionsBike
} from '@mui/icons-material';
import axios from 'axios';

const SafeNavigation = () => {
    const [origin, setOrigin] = useState({ latitude: '', longitude: '' });
    const [destination, setDestination] = useState({ latitude: '', longitude: '' });
    const [mode, setMode] = useState('walking');
    const [loading, setLoading] = useState(false);
    const [routeData, setRouteData] = useState(null);
    const [error, setError] = useState(null);

    const getCurrentLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setOrigin({
                        latitude: position.coords.latitude.toString(),
                        longitude: position.coords.longitude.toString()
                    });
                },
                (error) => {
                    setError('Unable to get current location');
                }
            );
        }
    };

    const calculateRoute = async () => {
        if (!origin.latitude || !origin.longitude || !destination.latitude || !destination.longitude) {
            setError('Please enter both origin and destination coordinates');
            return;
        }

        setLoading(true);
        setError(null);
        setRouteData(null);

        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
            const response = await axios.post(`${API_URL}/navigation/safe-route`, {
                origin: {
                    latitude: parseFloat(origin.latitude),
                    longitude: parseFloat(origin.longitude)
                },
                destination: {
                    latitude: parseFloat(destination.latitude),
                    longitude: parseFloat(destination.longitude)
                },
                mode
            });

            if (response.data.success) {
                setRouteData(response.data.data);
            } else {
                setError('Failed to calculate route');
            }
        } catch (err) {
            console.error('Route calculation error:', err);
            setError(err.response?.data?.message || 'Failed to calculate safe route');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="md" sx={{ py: 3 }}>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h4" fontWeight="bold" gutterBottom>
                    <NavigationIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Safe Route Navigator
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Get AI-powered safe routes that avoid high-risk zones
                </Typography>
            </Box>

            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Origin
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                        <TextField
                            label="Latitude"
                            type="number"
                            value={origin.latitude}
                            onChange={(e) => setOrigin({ ...origin, latitude: e.target.value })}
                            fullWidth
                            size="small"
                        />
                        <TextField
                            label="Longitude"
                            type="number"
                            value={origin.longitude}
                            onChange={(e) => setOrigin({ ...origin, longitude: e.target.value })}
                            fullWidth
                            size="small"
                        />
                        <Button
                            variant="outlined"
                            startIcon={<MyLocationIcon />}
                            onClick={getCurrentLocation}
                            sx={{ minWidth: 150 }}
                        >
                            Use Current
                        </Button>
                    </Box>

                    <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                        Destination
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                        <TextField
                            label="Latitude"
                            type="number"
                            value={destination.latitude}
                            onChange={(e) => setDestination({ ...destination, latitude: e.target.value })}
                            fullWidth
                            size="small"
                        />
                        <TextField
                            label="Longitude"
                            type="number"
                            value={destination.longitude}
                            onChange={(e) => setDestination({ ...destination, longitude: e.target.value })}
                            fullWidth
                            size="small"
                        />
                    </Box>

                    <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                        Travel Mode
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                        <Chip
                            icon={<DirectionsWalk />}
                            label="Walking"
                            onClick={() => setMode('walking')}
                            color={mode === 'walking' ? 'primary' : 'default'}
                            clickable
                        />
                        <Chip
                            icon={<DirectionsBike />}
                            label="Cycling"
                            onClick={() => setMode('cycling')}
                            color={mode === 'cycling' ? 'primary' : 'default'}
                            clickable
                        />
                        <Chip
                            icon={<DirectionsCar />}
                            label="Driving"
                            onClick={() => setMode('driving')}
                            color={mode === 'driving' ? 'primary' : 'default'}
                            clickable
                        />
                    </Box>

                    <Button
                        variant="contained"
                        size="large"
                        fullWidth
                        onClick={calculateRoute}
                        disabled={loading}
                        startIcon={loading ? <CircularProgress size={20} /> : <NavigationIcon />}
                        sx={{ mt: 2 }}
                    >
                        {loading ? 'Calculating...' : 'Calculate Safe Route'}
                    </Button>
                </CardContent>
            </Card>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {routeData && (
                <Card>
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            <CheckCircleIcon sx={{ color: 'success.main', mr: 1, verticalAlign: 'middle' }} />
                            Route Calculated
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                            <Chip
                                label={`${routeData.distance_km} km`}
                                color="primary"
                                variant="outlined"
                            />
                            <Chip
                                label={`${routeData.estimated_time_minutes} min`}
                                color="primary"
                                variant="outlined"
                            />
                            <Chip
                                label={routeData.mode}
                                color="default"
                                variant="outlined"
                            />
                        </Box>

                        {routeData.risk_zones_avoided && routeData.risk_zones_avoided.length > 0 && (
                            <Alert severity="warning" sx={{ mb: 2 }}>
                                <Typography variant="body2" fontWeight="bold">
                                    Risk Zones Avoided:
                                </Typography>
                                <List dense>
                                    {routeData.risk_zones_avoided.map((zone, index) => (
                                        <ListItem key={index}>
                                            <ListItemIcon>
                                                <WarningIcon color="warning" />
                                            </ListItemIcon>
                                            <ListItemText primary={zone} />
                                        </ListItem>
                                    ))}
                                </List>
                            </Alert>
                        )}

                        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                            Route includes {routeData.waypoints?.length || 0} waypoints
                        </Typography>

                        <Button
                            variant="outlined"
                            fullWidth
                            sx={{ mt: 2 }}
                            startIcon={<LocationOnIcon />}
                            onClick={() => {
                                // Open in Google Maps with waypoints
                                const origin = routeData.waypoints[0];
                                const dest = routeData.waypoints[routeData.waypoints.length - 1];
                                const url = `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lon}&destination=${dest.lat},${dest.lon}`;
                                window.open(url, '_blank');
                            }}
                        >
                            Open in Google Maps
                        </Button>
                    </CardContent>
                </Card>
            )}
            {/* Task 10: Geo-Fraud Detection Simulator */}
            <Card sx={{ mt: 3, border: '1px solid #ff9800' }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom color="warning.main">
                        <WarningIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                        Safety Simulator
                    </Typography>
                    <Typography variant="body2" paragraph>
                        Test the AI's ability to detect route deviations (e.g., kidnapping or scam attempts).
                    </Typography>
                    <Button
                        variant="contained"
                        color="warning"
                        fullWidth
                        onClick={async () => {
                            try {
                                alert("Simulating detour scam...");
                                const API_URL = import.meta.env.VITE_AI_ENGINE_URL || 'http://localhost:8000';
                                const res = await axios.post(`${API_URL}/fraud/geo-check`, {
                                    origin: { lat: 28.6304, lon: 77.2177 },
                                    destination: { lat: 28.6562, lon: 77.2410 },
                                    actualDistance: 15.0,
                                    fareQuoted: 800
                                });

                                if (res.data.is_fraudulent) {
                                    alert(`⚠️ ALERT TRIGGERED: ${res.data.warnings[0]}`);
                                } else {
                                    alert("Route looks safe.");
                                }
                            } catch (e) {
                                alert("Error contacting AI Engine: " + (e.response?.data?.detail || e.message));
                            }
                        }}
                    >
                        Simulate Route Deviation
                    </Button>
                </CardContent>
            </Card>
        </Container>
    );
};

export default SafeNavigation;
