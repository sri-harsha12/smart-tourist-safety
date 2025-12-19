import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    Card,
    CardContent,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    ListItemButton,
    Chip,
    CircularProgress,
    Alert,
    Tabs,
    Tab,
    IconButton
} from '@mui/material';
import {
    LocalHospital as HospitalIcon,
    LocalPolice as PoliceIcon,
    Phone as PhoneIcon,
    Directions as DirectionsIcon,
    MyLocation as MyLocationIcon,
    ArrowBack as ArrowBackIcon
} from '@mui/icons-material';

const EmergencyLocator = () => {
    const [location, setLocation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState(0);
    const [error, setError] = useState(null);

    // Mock data for emergency services (in production, this would come from an API)
    const emergencyServices = {
        hospitals: [
            {
                name: "AIIMS Delhi",
                address: "Ansari Nagar, New Delhi",
                phone: "011-26588500",
                distance: "2.3 km",
                lat: 28.5672,
                lon: 77.2100
            },
            {
                name: "Safdarjung Hospital",
                address: "Ring Road, New Delhi",
                phone: "011-26165060",
                distance: "3.1 km",
                lat: 28.5677,
                lon: 77.2063
            },
            {
                name: "Max Super Speciality Hospital",
                address: "Saket, New Delhi",
                phone: "011-26515050",
                distance: "4.5 km",
                lat: 28.5244,
                lon: 77.2066
            }
        ],
        police: [
            {
                name: "Connaught Place Police Station",
                address: "Parliament Street, New Delhi",
                phone: "011-23741156",
                distance: "1.8 km",
                lat: 28.6289,
                lon: 77.2065
            },
            {
                name: "Chanakyapuri Police Station",
                address: "Chanakyapuri, New Delhi",
                phone: "011-26110244",
                distance: "2.5 km",
                lat: 28.5986,
                lon: 77.1836
            },
            {
                name: "Hauz Khas Police Station",
                address: "Hauz Khas, New Delhi",
                phone: "011-26566577",
                distance: "5.2 km",
                lat: 28.5494,
                lon: 77.2001
            }
        ]
    };

    useEffect(() => {
        // Get current location
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLocation({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    });
                    setLoading(false);
                },
                (error) => {
                    console.error('Location error:', error);
                    setError('Unable to get your location. Please enable location services.');
                    setLoading(false);
                }
            );
        } else {
            setError('Geolocation is not supported by your browser.');
            setLoading(false);
        }
    }, []);

    const handleCall = (phone) => {
        window.location.href = `tel:${phone}`;
    };

    const handleDirections = (lat, lon) => {
        if (location) {
            window.open(
                `https://www.google.com/maps/dir/?api=1&origin=${location.latitude},${location.longitude}&destination=${lat},${lon}`,
                '_blank'
            );
        } else {
            window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lon}`, '_blank');
        }
    };

    const renderServiceList = (services, icon) => (
        <List>
            {services.map((service, index) => (
                <Card key={index} sx={{ mb: 2 }}>
                    <ListItem
                        secondaryAction={
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <IconButton
                                    edge="end"
                                    aria-label="call"
                                    onClick={() => handleCall(service.phone)}
                                    sx={{ bgcolor: 'success.main', color: 'white', '&:hover': { bgcolor: 'success.dark' } }}
                                >
                                    <PhoneIcon />
                                </IconButton>
                                <IconButton
                                    edge="end"
                                    aria-label="directions"
                                    onClick={() => handleDirections(service.lat, service.lon)}
                                    sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' } }}
                                >
                                    <DirectionsIcon />
                                </IconButton>
                            </Box>
                        }
                    >
                        <ListItemIcon>
                            {icon}
                        </ListItemIcon>
                        <ListItemText
                            primary={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography variant="subtitle1" fontWeight="bold">
                                        {service.name}
                                    </Typography>
                                    <Chip label={service.distance} size="small" color="primary" variant="outlined" />
                                </Box>
                            }
                            secondary={
                                <>
                                    <Typography variant="body2" color="text.secondary">
                                        {service.address}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        📞 {service.phone}
                                    </Typography>
                                </>
                            }
                        />
                    </ListItem>
                </Card>
            ))}
        </List>
    );

    return (
        <Container maxWidth="md" sx={{ py: 3 }}>
            <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                <IconButton onClick={() => window.history.back()}>
                    <ArrowBackIcon />
                </IconButton>
                <Box>
                    <Typography variant="h4" fontWeight="bold">
                        Emergency Services
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Find nearby hospitals and police stations
                    </Typography>
                </Box>
            </Box>

            {loading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
                    <CircularProgress />
                </Box>
            )}

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {!loading && !error && (
                <>
                    <Card sx={{ mb: 3 }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                <MyLocationIcon color="primary" />
                                <Typography variant="body2" fontWeight="bold">
                                    Your Location
                                </Typography>
                            </Box>
                            <Typography variant="caption" color="text.secondary">
                                {location ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}` : 'Location not available'}
                            </Typography>
                        </CardContent>
                    </Card>

                    <Tabs
                        value={activeTab}
                        onChange={(e, newValue) => setActiveTab(newValue)}
                        sx={{ mb: 3 }}
                        variant="fullWidth"
                    >
                        <Tab
                            icon={<HospitalIcon />}
                            label="Hospitals"
                            iconPosition="start"
                        />
                        <Tab
                            icon={<PoliceIcon />}
                            label="Police Stations"
                            iconPosition="start"
                        />
                    </Tabs>

                    {activeTab === 0 && renderServiceList(
                        emergencyServices.hospitals,
                        <HospitalIcon sx={{ fontSize: 40, color: 'error.main' }} />
                    )}

                    {activeTab === 1 && renderServiceList(
                        emergencyServices.police,
                        <PoliceIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                    )}

                    <Alert severity="info" sx={{ mt: 3 }}>
                        <Typography variant="body2" fontWeight="bold">
                            Emergency Numbers
                        </Typography>
                        <Typography variant="caption">
                            Police: 100 | Ambulance: 102 | Women Helpline: 1091
                        </Typography>
                    </Alert>
                </>
            )}
        </Container>
    );
};

export default EmergencyLocator;
