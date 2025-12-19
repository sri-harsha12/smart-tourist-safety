import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Switch,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    Divider,
    Button,
    Avatar,
    Grid,
    Alert,
    Snackbar,
    Chip,
    CircularProgress
} from '@mui/material';
import {
    Notifications,
    Security,
    Language,
    Save
} from '@mui/icons-material';
import api from '../services/api';

const SettingsPage = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notifications, setNotifications] = useState(true);
    const [darkMode, setDarkMode] = useState(true);
    const [emailAlerts, setEmailAlerts] = useState(true);
    const [smsAlerts, setSmsAlerts] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await api.get('/auth/me');
                setUser(response.data.data);
            } catch (error) {
                console.error('Error fetching user profile:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, []);

    const handleSave = () => {
        setShowSuccess(true);
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ maxWidth: 1200, margin: '0 auto' }}>
            <Typography variant="h4" fontWeight="bold" sx={{ mb: 4 }}>Settings</Typography>

            <Grid container spacing={3}>
                {/* Profile Section */}
                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                        <Avatar
                            src="/static/images/avatar/2.jpg"
                            sx={{ width: 100, height: 100, margin: '0 auto', mb: 2 }}
                        />
                        <Typography variant="h6">{user?.full_name || 'Admin Officer'}</Typography>
                        <Typography color="textSecondary" gutterBottom>{user?.designation || 'Police Admin'}</Typography>

                        <Box sx={{ mt: 3, textAlign: 'left' }}>
                            <Typography variant="subtitle2" color="textSecondary">Username</Typography>
                            <Typography sx={{ mb: 2 }}>{user?.username}</Typography>

                            <Typography variant="subtitle2" color="textSecondary">Email</Typography>
                            <Typography sx={{ mb: 2 }}>{user?.email}</Typography>

                            <Typography variant="subtitle2" color="textSecondary">Department</Typography>
                            <Typography sx={{ mb: 2 }}>{user?.department || 'Police Dept'}</Typography>

                            <Typography variant="subtitle2" color="textSecondary">Role</Typography>
                            <Chip label={user?.role || 'ADMIN'} color="primary" size="small" />
                        </Box>
                    </Paper>
                </Grid>

                {/* Settings Controls */}
                <Grid item xs={12} md={8}>
                    <Paper sx={{ p: 3, mb: 3 }}>
                        <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Notifications /> Command Center Notifications
                        </Typography>
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                            Manage how you receive alerts about tourist incidents.
                        </Typography>
                        <List>
                            <ListItem>
                                <ListItemText
                                    primary="Push Notifications"
                                    secondary="Receive real-time alerts on this dashboard"
                                />
                                <ListItemSecondaryAction>
                                    <Switch checked={notifications} onChange={(e) => setNotifications(e.target.checked)} />
                                </ListItemSecondaryAction>
                            </ListItem>
                            <Divider />
                            <ListItem>
                                <ListItemText
                                    primary="Email Alerts"
                                    secondary={`Send critical alerts to ${user?.email}`}
                                />
                                <ListItemSecondaryAction>
                                    <Switch checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} />
                                </ListItemSecondaryAction>
                            </ListItem>
                            <Divider />
                            <ListItem>
                                <ListItemText
                                    primary="SMS Alerts"
                                    secondary="Receive emergency alerts via SMS"
                                />
                                <ListItemSecondaryAction>
                                    <Switch checked={smsAlerts} onChange={(e) => setSmsAlerts(e.target.checked)} />
                                </ListItemSecondaryAction>
                            </ListItem>
                        </List>
                    </Paper>

                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Security /> System Preferences
                        </Typography>
                        <List>
                            <ListItem>
                                <ListItemText
                                    primary="Dark Mode"
                                    secondary="Toggle dark/light theme for the dashboard"
                                />
                                <ListItemSecondaryAction>
                                    <Switch checked={darkMode} onChange={(e) => setDarkMode(e.target.checked)} />
                                </ListItemSecondaryAction>
                            </ListItem>
                            <Divider />
                            <ListItem>
                                <ListItemText
                                    primary="Language"
                                    secondary="System language (English)"
                                />
                                <ListItemSecondaryAction>
                                    <Button variant="outlined" size="small" startIcon={<Language />}>
                                        Change
                                    </Button>
                                </ListItemSecondaryAction>
                            </ListItem>
                        </List>

                        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                            <Button
                                variant="contained"
                                startIcon={<Save />}
                                onClick={handleSave}
                            >
                                Save Changes
                            </Button>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>

            <Snackbar
                open={showSuccess}
                autoHideDuration={3000}
                onClose={() => setShowSuccess(false)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert severity="success" variant="filled">
                    Settings saved successfully!
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default SettingsPage;
