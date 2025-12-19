import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    Card,
    CardContent,
    TextField,
    Button,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Alert,
    CircularProgress,
    IconButton,
    Chip,
    List,
    ListItem,
    ListItemText,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material';
import {
    ArrowBack as ArrowBackIcon,
    MyLocation as MyLocationIcon,
    Warning as WarningIcon,
    CheckCircle as CheckCircleIcon,
    Report as ReportIcon
} from '@mui/icons-material';
import axios from 'axios';

const ReportUnsafeZone = () => {
    const [location, setLocation] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        type: 'suspicious_activity',
        description: '',
        severity: 'medium'
    });
    const [recentReports, setRecentReports] = useState([]);
    const [showReports, setShowReports] = useState(false);

    const reportTypes = [
        { value: 'suspicious_activity', label: 'Suspicious Activity' },
        { value: 'harassment', label: 'Harassment' },
        { value: 'theft', label: 'Theft/Robbery' },
        { value: 'poor_lighting', label: 'Poor Lighting' },
        { value: 'unsafe_area', label: 'Unsafe Area' },
        { value: 'other', label: 'Other' }
    ];

    const severityLevels = [
        { value: 'low', label: 'Low', color: 'warning' },
        { value: 'medium', label: 'Medium', color: 'error' },
        { value: 'high', label: 'High', color: 'error' },
        { value: 'critical', label: 'Critical', color: 'error' }
    ];

    useEffect(() => {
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
                    setError('Unable to get your location. Please enable location services.');
                }
            );
        }

        // Fetch recent reports
        fetchRecentReports();
    }, []);

    const fetchRecentReports = async () => {
        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
            const response = await axios.get(`${API_URL}/safety/reports/recent`);
            if (response.data.success) {
                setRecentReports(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching reports:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!location) {
            setError('Location is required. Please enable location services.');
            return;
        }

        if (!formData.description.trim()) {
            setError('Please provide a description of the unsafe zone.');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
            const touristData = JSON.parse(localStorage.getItem('touristData') || '{}');

            const response = await axios.post(`${API_URL}/safety/report-unsafe-zone`, {
                tourist_id: touristData.id,
                location: {
                    latitude: location.latitude,
                    longitude: location.longitude
                },
                type: formData.type,
                description: formData.description,
                severity: formData.severity
            });

            if (response.data.success) {
                setSuccess(true);
                setFormData({
                    type: 'suspicious_activity',
                    description: '',
                    severity: 'medium'
                });
                fetchRecentReports();

                setTimeout(() => {
                    setSuccess(false);
                }, 5000);
            }
        } catch (error) {
            console.error('Error submitting report:', error);
            setError(error.response?.data?.message || 'Failed to submit report. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="md" sx={{ py: 3 }}>
            <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                <IconButton onClick={() => window.history.back()}>
                    <ArrowBackIcon />
                </IconButton>
                <Box>
                    <Typography variant="h4" fontWeight="bold">
                        Report Unsafe Zone
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Help keep the community safe by reporting unsafe areas
                    </Typography>
                </Box>
            </Box>

            {success && (
                <Alert severity="success" sx={{ mb: 3 }} icon={<CheckCircleIcon />}>
                    <Typography variant="body2" fontWeight="bold">
                        Report Submitted Successfully!
                    </Typography>
                    <Typography variant="caption">
                        Thank you for helping keep tourists safe. Your report will be reviewed by authorities.
                    </Typography>
                </Alert>
            )}

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <MyLocationIcon color="primary" />
                        <Typography variant="body2" fontWeight="bold">
                            Current Location
                        </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                        {location
                            ? `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`
                            : 'Getting location...'}
                    </Typography>
                </CardContent>
            </Card>

            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <form onSubmit={handleSubmit}>
                        <FormControl fullWidth sx={{ mb: 3 }}>
                            <InputLabel>Report Type</InputLabel>
                            <Select
                                value={formData.type}
                                label="Report Type"
                                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                            >
                                {reportTypes.map((type) => (
                                    <MenuItem key={type.value} value={type.value}>
                                        {type.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl fullWidth sx={{ mb: 3 }}>
                            <InputLabel>Severity</InputLabel>
                            <Select
                                value={formData.severity}
                                label="Severity"
                                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                            >
                                {severityLevels.map((level) => (
                                    <MenuItem key={level.value} value={level.value}>
                                        <Chip
                                            label={level.label}
                                            color={level.color}
                                            size="small"
                                            sx={{ mr: 1 }}
                                        />
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Description"
                            placeholder="Please describe what makes this area unsafe..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            sx={{ mb: 3 }}
                            required
                        />

                        <Button
                            type="submit"
                            variant="contained"
                            size="large"
                            fullWidth
                            disabled={loading || !location}
                            startIcon={loading ? <CircularProgress size={20} /> : <ReportIcon />}
                        >
                            {loading ? 'Submitting...' : 'Submit Report'}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Button
                variant="outlined"
                fullWidth
                onClick={() => setShowReports(true)}
                sx={{ mb: 2 }}
            >
                View Recent Community Reports ({recentReports.length})
            </Button>

            <Alert severity="info">
                <Typography variant="body2" fontWeight="bold">
                    Your Safety Matters
                </Typography>
                <Typography variant="caption">
                    All reports are anonymous and will be reviewed by local authorities.
                    For immediate emergencies, call 100 (Police) or 102 (Ambulance).
                </Typography>
            </Alert>

            {/* Recent Reports Dialog */}
            <Dialog open={showReports} onClose={() => setShowReports(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Recent Community Reports</DialogTitle>
                <DialogContent>
                    {recentReports.length === 0 ? (
                        <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                            No recent reports in your area
                        </Typography>
                    ) : (
                        <List>
                            {recentReports.map((report, index) => (
                                <ListItem key={index} divider>
                                    <ListItemText
                                        primary={
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <WarningIcon color="warning" fontSize="small" />
                                                <Typography variant="subtitle2">
                                                    {report.type.replace('_', ' ').toUpperCase()}
                                                </Typography>
                                                <Chip
                                                    label={report.severity}
                                                    size="small"
                                                    color={report.severity === 'high' || report.severity === 'critical' ? 'error' : 'warning'}
                                                />
                                            </Box>
                                        }
                                        secondary={
                                            <>
                                                <Typography variant="body2" color="text.secondary">
                                                    {report.description}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {report.distance} • {report.time_ago}
                                                </Typography>
                                            </>
                                        }
                                    />
                                </ListItem>
                            ))}
                        </List>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowReports(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default ReportUnsafeZone;
