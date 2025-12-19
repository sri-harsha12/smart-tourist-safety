import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    AppBar,
    Toolbar,
    IconButton,
    Card,
    CardContent,
    Grid,
    Alert,
    Avatar,
    Fab
} from '@mui/material';
import {
    Menu as MenuIcon,
    LocationOn as LocationIcon,
    Phone as PhoneIcon,
    Info as InfoIcon,
    Mic as MicIcon,
    MicOff as MicOffIcon,
    VerifiedUser,
    Navigation as NavigationIcon,
    Group,
    SmartToy,
    Explore
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import PanicButton from '../components/PanicButton';

import LocationTracker from '../components/LocationTracker';
import LanguageSelector from '../components/LanguageSelector';
import RealTimeSafetyDashboard from '../components/RealTimeSafetyDashboard';
import GeofenceAlert from '../components/GeofenceAlert';
import useVoiceSOS from '../hooks/useVoiceSOS';
import useGeofencing from '../hooks/useGeofencing';
import WeatherWidget from '../components/WeatherWidget';

import axios from 'axios';

const HomePage = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [tourist, setTourist] = useState(null);
    const [location, setLocation] = useState(null);

    const [safetyData, setSafetyData] = useState(null);

    // Voice SOS integration
    const panicButtonRef = useRef(null);

    const handleVoiceSOS = React.useCallback(() => {
        if (panicButtonRef.current) {
            panicButtonRef.current.triggerSOS();
        }
    }, []);

    const { isListening, toggleListening, transcript } = useVoiceSOS(handleVoiceSOS);

    // Geofencing integration - Renamed alert to geoAlert to avoid conflict
    const { isInDangerZone, currentZone, alert: geoAlert, dismissAlert } = useGeofencing(tourist?.id, location);

    useEffect(() => {
        // Load tourist data from localStorage
        const touristData = localStorage.getItem('touristData');
        if (touristData) {
            const parsedTourist = JSON.parse(touristData);

            // Auto-logout broken test users to fix 500 errors
            if (parsedTourist.id === 'test-id-123' || !parsedTourist.id) {
                console.log("Found broken test user, logging out...");
                localStorage.removeItem('touristData');
                window.location.reload();
                return;
            }

            setTourist(parsedTourist);

            // Fetch safety score
            const fetchSafetyScore = async () => {
                try {
                    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
                    const response = await axios.get(`${API_URL}/tourists/${parsedTourist.id}/safety-score`);
                    if (response.data.success) {
                        setSafetyData(response.data.data);
                    }
                } catch (error) {
                    console.error('Error fetching safety score:', error);
                }
            };

            // Initial fetch
            fetchSafetyScore();

            // Auto-refresh every 30 seconds for real-time updates
            const intervalId = setInterval(fetchSafetyScore, 30000);

            return () => clearInterval(intervalId);
        }

        // Get current location
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLocation({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    });
                },
                (error) => {
                    console.error('Location error:', error);
                }
            );
        }
    }, []);

    const handleAlertSent = (data) => {
        console.log('Alert sent:', data);
    };

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'transparent' }}>
            {/* Background Location Tracker - Runs only when tourist is logged in */}
            {tourist?.id && <LocationTracker touristId={tourist.id} />}

            {/* App Bar */}
            <AppBar position="static" sx={{ bgcolor: '#667eea' }}>
                <Toolbar>
                    <IconButton edge="start" color="inherit" sx={{ mr: 2 }}>
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
                        {t('app.title')}
                    </Typography>

                    {/* Microphone Toggle */}
                    <IconButton color="inherit" onClick={toggleListening} sx={{ mr: 1 }}>
                        {isListening ?
                            <MicIcon sx={{ color: '#ef4444', animation: 'pulse 1.5s infinite' }} /> :
                            <MicOffIcon />
                        }
                    </IconButton>

                    <LanguageSelector />

                    <IconButton color="inherit" onClick={() => window.location.href = '/profile'}>
                        <Avatar sx={{ width: 32, height: 32, bgcolor: 'white', color: 'primary.main' }}>
                            {tourist?.name?.charAt(0)}
                        </Avatar>
                    </IconButton>
                </Toolbar>
            </AppBar>

            {/* Voice Feedback Toast */}
            {isListening && transcript && (
                <Box sx={{
                    position: 'fixed',
                    top: 70,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    bgcolor: 'rgba(0,0,0,0.7)',
                    color: 'white',
                    px: 2,
                    py: 0.5,
                    borderRadius: 4,
                    zIndex: 100
                }}>
                    <Typography variant="caption">🎤 {transcript}</Typography>
                </Box>
            )}

            <Container maxWidth={false} sx={{ py: 3, px: { xs: 2, md: 4 } }}>
                <Grid container spacing={3}>
                    {/* Left Column: Status & Dashboard */}
                    <Grid item xs={12} md={3}>
                        <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
                            <CardContent>
                                <Typography variant="h5" fontWeight="bold" gutterBottom>
                                    {tourist ? t('home.welcome', { name: tourist.name }) : t('home.welcome_guest')} 👋
                                </Typography>
                                <Typography variant="body2">
                                    {t('home.subtitle')}
                                </Typography>
                            </CardContent>
                        </Card>

                        {/* Real-time Safety Dashboard */}
                        {tourist?.id && <RealTimeSafetyDashboard safetyData={safetyData} location={location} />}

                        {/* Safety Status */}
                        <Alert severity="success" sx={{ mb: 3 }}>
                            <Typography variant="body2" fontWeight="bold">
                                ✅ {t('home.safe_status')}
                            </Typography>
                            <Typography variant="caption">
                                {t('home.last_updated', { time: new Date().toLocaleTimeString() })}
                            </Typography>
                        </Alert>
                    </Grid>

                    {/* Spacer to push content to right */}
                    <Grid item xs={false} md={4} sx={{ display: { xs: 'none', md: 'block' } }} />

                    {/* Right Column: Quick Actions & Weather */}
                    <Grid item xs={12} md={5}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom>
                            {t('home.quick_actions')}
                        </Typography>

                        <Grid container spacing={2} sx={{ mb: 3 }}>
                            <Grid item xs={6} sm={4} md={2}>
                                <Card
                                    sx={{ textAlign: 'center', cursor: 'pointer', height: '140px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
                                    onClick={() => navigate('/digital-id')}
                                >
                                    <CardContent>
                                        <InfoIcon sx={{ fontSize: 32, color: 'primary.main', mb: 1 }} />
                                        <Typography variant="caption" display="block" fontWeight="bold">
                                            {t('home.digital_id')}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={6} sm={4} md={2}>
                                <Card
                                    sx={{ textAlign: 'center', cursor: 'pointer', height: '140px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
                                    onClick={() => {
                                        if (location) {
                                            window.open(`https://www.google.com/maps?q=${location.latitude},${location.longitude}`, '_blank');
                                        } else {
                                            alert(t('home.getting_location_message') || 'Fetching your location... Please wait.');
                                            navigator.geolocation.getCurrentPosition(
                                                (pos) => {
                                                    const newLoc = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
                                                    setLocation(newLoc);
                                                    const url = `https://www.google.com/maps?q=${newLoc.latitude},${newLoc.longitude}`;
                                                    window.open(url, '_blank');
                                                }
                                            );
                                        }
                                    }}
                                >
                                    <CardContent>
                                        <LocationIcon sx={{ fontSize: 32, color: 'success.main', mb: 1 }} />
                                        <Typography variant="caption" display="block" fontWeight="bold">
                                            {t('home.my_location')}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={6} sm={4} md={2}>
                                <Card
                                    sx={{ textAlign: 'center', cursor: 'pointer', height: '140px', display: 'flex', flexDirection: 'column', justifyContent: 'center', bgcolor: '#e0f2f1' }}
                                    onClick={async () => {
                                        try {
                                            if (navigator.vibrate) navigator.vibrate(200);
                                            if (!tourist?.id) { alert("User not logged in!"); return; }

                                            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
                                            const token = localStorage.getItem('token');
                                            // Using current location variable from state
                                            const res = await axios.post(`${API_URL}/tourists/${tourist.id}/check-in`, {
                                                location: location
                                            }, { headers: { 'Authorization': `Bearer ${token}` } });

                                            if (res.data.success) alert(`✅ Safety Check-in Recorded!\nStatus: ${res.data.data.checkInStatus}`);
                                            else alert("Check-in server error: " + res.data.message);
                                        } catch (e) {
                                            console.error("Check-in failed:", e);
                                            alert("Check-in failed.");
                                        }
                                    }}
                                >
                                    <CardContent>
                                        <VerifiedUser sx={{ fontSize: 32, color: 'teal', mb: 1 }} />
                                        <Typography variant="caption" display="block" fontWeight="bold" color="teal">
                                            {t('home.check_in')}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={6} sm={4} md={2}>
                                <Card
                                    sx={{ textAlign: 'center', cursor: 'pointer', height: '140px', display: 'flex', flexDirection: 'column', justifyContent: 'center', bgcolor: '#e3f2fd' }}
                                    onClick={() => navigate('/navigation')}
                                >
                                    <CardContent>
                                        <NavigationIcon sx={{ fontSize: 32, color: 'primary.main', mb: 1 }} />
                                        <Typography variant="caption" display="block" fontWeight="bold" color="primary.main">
                                            {t('home.safe_route')}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={6} sm={4} md={2}>
                                <Card
                                    sx={{ textAlign: 'center', cursor: 'pointer', height: '140px', display: 'flex', flexDirection: 'column', justifyContent: 'center', bgcolor: '#fff9c4' }}
                                    onClick={() => navigate('/explore3d')}
                                >
                                    <CardContent>
                                        <Explore sx={{ fontSize: 32, color: '#fbc02d', mb: 1 }} />
                                        <Typography variant="caption" display="block" fontWeight="bold" color="#fbc02d">
                                            {t('home.explore_3d')}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={6} sm={4} md={2}>
                                <Card
                                    sx={{ textAlign: 'center', cursor: 'pointer', height: '140px', display: 'flex', flexDirection: 'column', justifyContent: 'center', bgcolor: '#f3e5f5' }}
                                    onClick={() => navigate('/360-view')}
                                >
                                    <CardContent>
                                        <Typography variant="h4" sx={{ mb: 1 }}>🏰</Typography>
                                        <Typography variant="caption" display="block" fontWeight="bold" color="#7b1fa2">
                                            {t('home.view_360')}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>

                            {/* --- NEW AI FEATURES --- */}

                            {/* Task 16: Scam Detector */}
                            <Grid item xs={6} sm={4} md={2}>
                                <Card
                                    sx={{ textAlign: 'center', cursor: 'pointer', height: '140px', display: 'flex', flexDirection: 'column', justifyContent: 'center', bgcolor: '#fff3e0' }}
                                    onClick={() => navigate('/scam-detector')}
                                >
                                    <CardContent>
                                        <Typography variant="h4" sx={{ mb: 1 }}>🕵️‍♀️</Typography>
                                        <Typography variant="caption" display="block" fontWeight="bold" color="#e65100">
                                            Check Scam
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>

                            {/* Task 12: Digital Witness */}
                            <Grid item xs={6} sm={4} md={2}>
                                <Card
                                    sx={{ textAlign: 'center', cursor: 'pointer', height: '140px', display: 'flex', flexDirection: 'column', justifyContent: 'center', bgcolor: '#ffebee' }}
                                    onClick={() => navigate('/digital-witness')}
                                >
                                    <CardContent>
                                        <Typography variant="h4" sx={{ mb: 1 }}>👁️</Typography>
                                        <Typography variant="caption" display="block" fontWeight="bold" color="#c62828">
                                            Digital Witness
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>

                            {/* Task 13: ID Verification */}
                            <Grid item xs={6} sm={4} md={2}>
                                <Card
                                    sx={{ textAlign: 'center', cursor: 'pointer', height: '140px', display: 'flex', flexDirection: 'column', justifyContent: 'center', bgcolor: '#e8f5e9' }}
                                    onClick={() => navigate('/verify-id')}
                                >
                                    <CardContent>
                                        <Typography variant="h4" sx={{ mb: 1 }}>🆔</Typography>
                                        <Typography variant="caption" display="block" fontWeight="bold" color="#2e7d32">
                                            Verify ID
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>

                            {/* New Safety Simulator Button */}
                            <Grid item xs={6} sm={4} md={2}>
                                <Card
                                    sx={{ textAlign: 'center', cursor: 'pointer', height: '140px', display: 'flex', flexDirection: 'column', justifyContent: 'center', bgcolor: '#fff3e0', border: '2px dashed #ff9800' }}
                                    onClick={async () => {
                                        try {
                                            if (!confirm("Simulate a Taxi Route Scam (Detour)?")) return;

                                            // Show loading state
                                            const btn = document.activeElement;
                                            if (btn) btn.disabled = true;

                                            alert("Simulating 15km detour for a 4km trip...");

                                            const API_URL = import.meta.env.VITE_AI_ENGINE_URL || 'http://localhost:8000';

                                            // Task 10: Geo-Fraud Payload
                                            const res = await axios.post(`${API_URL}/fraud/geo-check`, {
                                                origin: { lat: 28.6304, lon: 77.2177 },    // Connaught Place
                                                destination: { lat: 28.6562, lon: 77.2410 }, // Red Fort (~4-5km)
                                                actualDistance: 15.0,  // Simulating 15km (Suspicious detour)
                                                fareQuoted: 800        // Simulating high fare
                                            });

                                            if (res.data.is_fraudulent) {
                                                alert(`⚠️ ALERT TRIGGERED: ${res.data.warnings[0]}\n\nRisk Score: ${res.data.risk_score}/100\nThis would notify police.`);
                                            } else {
                                                alert(`✅ Route looks safe. Risk Score: ${res.data.risk_score}`);
                                            }
                                        } catch (e) {
                                            console.error(e);
                                            alert("Error contacting AI Engine: " + (e.response?.data?.detail || e.message));
                                        }
                                    }}
                                >
                                    <CardContent>
                                        <Typography variant="h4" sx={{ mb: 1 }}>🧪</Typography>
                                        <Typography variant="caption" display="block" fontWeight="bold" color="#ef6c00">
                                            Simulate Risk
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>

                        {/* Weather Forecast (Filling the Red Square Space) */}
                        <WeatherWidget
                            latitude={location?.latitude || 28.6139}
                            longitude={location?.longitude || 77.2090}
                        />
                    </Grid>


                    {/* Separator for Main Features */}
                    <Grid item xs={12}>

                    </Grid>

                    {/* Separator to ensure Features start on new row */}
                    <Grid item xs={12} />

                    {/* Feature Cards Grid */}
                    <Grid item xs={12} md={6} lg={4}>
                        <Card
                            sx={{
                                minHeight: '140px',
                                cursor: 'pointer',
                                background: 'linear-gradient(135deg, #ff9800 0%, #ff5722 100%)',
                                color: 'white',
                                '&:hover': {
                                    transform: 'scale(1.02)',
                                    transition: 'transform 0.2s'
                                }
                            }}
                            onClick={() => navigate('/report-zone')}
                        >
                            <CardContent>
                                <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    ⚠️ {t('features.report_zone.title')}
                                </Typography>
                                <Typography variant="body2">
                                    {t('features.report_zone.desc')}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={6} lg={4}>
                        <Card
                            sx={{
                                minHeight: '140px',
                                cursor: 'pointer',
                                background: 'linear-gradient(135deg, #7b1fa2 0%, #4a148c 100%)',
                                color: 'white',
                                '&:hover': {
                                    transform: 'scale(1.02)',
                                    transition: 'transform 0.2s'
                                }
                            }}
                            onClick={() => navigate('/solo')}
                        >
                            <CardContent>
                                <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    🛡️ {t('features.solo_mode.title')}
                                </Typography>
                                <Typography variant="body2">
                                    {t('features.solo_mode.desc')}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={6} lg={4}>
                        <Card
                            sx={{
                                minHeight: '140px',
                                cursor: 'pointer',
                                background: 'linear-gradient(135deg, #ff4081 0%, #c51162 100%)',
                                color: 'white',
                                '&:hover': {
                                    transform: 'scale(1.02)',
                                    transition: 'transform 0.2s'
                                }
                            }}
                            onClick={() => navigate('/group-safety')}
                        >
                            <CardContent>
                                <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    👨‍👩‍👧‍👦 {t('features.group_mode.title')}
                                </Typography>
                                <Typography variant="body2">
                                    {t('features.group_mode.desc')}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={6} lg={6}>
                        <Card
                            sx={{
                                minHeight: '140px',
                                cursor: 'pointer',
                                background: 'linear-gradient(135deg, #f44336 0%, #e91e63 100%)',
                                color: 'white',
                                '&:hover': {
                                    transform: 'scale(1.02)',
                                    transition: 'transform 0.2s'
                                }
                            }}
                            onClick={() => window.location.href = '/emergency'}
                        >
                            <CardContent>
                                <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    🚨 {t('features.emergency_services.title')}
                                </Typography>
                                <Typography variant="body2">
                                    {t('features.emergency_services.desc')}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={6} lg={6}>
                        <Card sx={{ minHeight: '140px' }}>
                            <CardContent>
                                <Typography variant="h6" fontWeight="bold" gutterBottom>
                                    📞 {t('home.emergency_contacts')}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <PhoneIcon sx={{ mr: 1, color: 'error.main' }} />
                                        <Typography variant="body2">
                                            {t('home.police')}: <strong>100</strong>
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <PhoneIcon sx={{ mr: 1, color: 'error.main' }} />
                                        <Typography variant="body2">
                                            {t('home.ambulance')}: <strong>102</strong>
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <PhoneIcon sx={{ mr: 1, color: 'error.main' }} />
                                        <Typography variant="body2">
                                            {t('home.helpline')}: <strong>1363</strong>
                                        </Typography>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" fontWeight="bold" gutterBottom>
                                    💡 {t('home.safety_tips')}
                                </Typography>
                                <Typography variant="body2">
                                    • {t('home.tips.tip1')} • {t('home.tips.tip2')} • {t('home.tips.tip3')} • {t('home.tips.tip4')}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </Container>

            {/* AI Assistant FAB */}
            <Fab
                color="primary"
                aria-label="chat"
                sx={{ position: 'fixed', bottom: 100, right: 20, zIndex: 1000 }}
                onClick={() => navigate('/chat')}
            >
                <SmartToy />
            </Fab>

            {/* Floating SOS Button via Ref */}
            <PanicButton
                ref={panicButtonRef}
                touristId={tourist?.id}
                onAlertSent={handleAlertSent}
            />

            {/* Geofencing Alert Dialog */}
            <GeofenceAlert
                alert={geoAlert}
                onDismiss={dismissAlert}
                onGetSafeRoute={() => window.location.href = '/navigation'}
            />
        </Box >
    );
};

export default HomePage;
