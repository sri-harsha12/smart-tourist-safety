import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    Paper,
    Avatar,
    Grid,
    Chip,
    Button,
    AppBar,
    Toolbar,
    IconButton,
    List,
    ListItem,
    ListItemText,
    Divider
} from '@mui/material';
import {
    ArrowBack as BackIcon,
    Edit as EditIcon,
    Logout as LogoutIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const ProfilePage = () => {
    const navigate = useNavigate();
    const [tourist, setTourist] = useState(null);

    useEffect(() => {
        const touristData = localStorage.getItem('touristData');
        if (touristData) {
            setTourist(JSON.parse(touristData));
        }
    }, []);

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('touristData');
            localStorage.removeItem('touristId');
            navigate('/register');
        }
    };

    if (!tourist) {
        return <Typography>Loading...</Typography>;
    }

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'transparent' }}>
            {/* App Bar */}
            <AppBar position="static" sx={{ bgcolor: '#667eea' }}>
                <Toolbar>
                    <IconButton edge="start" color="inherit" onClick={() => navigate('/home')}>
                        <BackIcon />
                    </IconButton>
                    <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
                        My Profile
                    </Typography>
                    <IconButton color="inherit" onClick={handleLogout}>
                        <LogoutIcon />
                    </IconButton>
                </Toolbar>
            </AppBar>

            <Container maxWidth="sm" sx={{ py: 3 }}>
                {/* Profile Header */}
                <Paper sx={{ p: 3, mb: 3, textAlign: 'center' }}>
                    <Avatar
                        sx={{
                            width: 100,
                            height: 100,
                            margin: '0 auto',
                            mb: 2,
                            bgcolor: 'primary.main',
                            fontSize: 40,
                            fontWeight: 'bold'
                        }}
                    >
                        {tourist.name?.charAt(0)}
                    </Avatar>
                    <Typography variant="h5" fontWeight="bold">
                        {tourist.name}
                    </Typography>
                    <Typography color="text.secondary" gutterBottom>
                        {tourist.nationality}
                    </Typography>
                    <Chip
                        label={tourist.status || 'ACTIVE'}
                        color="success"
                        size="small"
                        sx={{ mt: 1 }}
                    />
                </Paper>

                {/* Personal Information */}
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                        Personal Information
                    </Typography>
                    <List>
                        <ListItem>
                            <ListItemText
                                primary="Tourist ID"
                                secondary={tourist.id?.substring(0, 13) + '...'}
                            />
                        </ListItem>
                        <Divider />
                        <ListItem>
                            <ListItemText
                                primary="Passport Number"
                                secondary={tourist.passport_number}
                            />
                        </ListItem>
                        <Divider />
                        <ListItem>
                            <ListItemText
                                primary="Phone"
                                secondary={tourist.phone}
                            />
                        </ListItem>
                        <Divider />
                        <ListItem>
                            <ListItemText
                                primary="Email"
                                secondary={tourist.email}
                            />
                        </ListItem>
                    </List>
                </Paper>

                {/* Travel Information */}
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                        Travel Information
                    </Typography>
                    <List>
                        <ListItem>
                            <ListItemText
                                primary="Arrival Date"
                                secondary={new Date(tourist.arrival_date).toLocaleDateString()}
                            />
                        </ListItem>
                        <Divider />
                        <ListItem>
                            <ListItemText
                                primary="Departure Date"
                                secondary={new Date(tourist.departure_date).toLocaleDateString()}
                            />
                        </ListItem>
                        <Divider />
                        <ListItem>
                            <ListItemText
                                primary="Risk Score"
                                secondary={`${tourist.risk_score || 0}/100 - ${tourist.risk_score < 30 ? 'Low Risk' : tourist.risk_score < 70 ? 'Medium Risk' : 'High Risk'}`}
                            />
                        </ListItem>
                    </List>
                </Paper>

                {/* Emergency Contacts */}
                {tourist.emergency_contacts && tourist.emergency_contacts.length > 0 && (
                    <Paper sx={{ p: 3, mb: 3 }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom>
                            Emergency Contacts
                        </Typography>
                        {tourist.emergency_contacts.map((contact, index) => (
                            <Box key={index} sx={{ mb: 2 }}>
                                <Typography variant="subtitle2" fontWeight="bold">
                                    {contact.name}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {contact.relationship}
                                </Typography>
                                <Typography variant="body2">
                                    {contact.phone}
                                </Typography>
                                {contact.email && (
                                    <Typography variant="body2">
                                        {contact.email}
                                    </Typography>
                                )}
                            </Box>
                        ))}
                    </Paper>
                )}

                {/* Actions */}
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <Button
                            fullWidth
                            variant="outlined"
                            startIcon={<EditIcon />}
                            onClick={() => alert('Edit profile feature coming soon!')}
                        >
                            Edit Profile
                        </Button>
                    </Grid>
                    <Grid item xs={12}>
                        <Button
                            fullWidth
                            variant="outlined"
                            color="error"
                            startIcon={<LogoutIcon />}
                            onClick={handleLogout}
                        >
                            Logout
                        </Button>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
};

export default ProfilePage;
