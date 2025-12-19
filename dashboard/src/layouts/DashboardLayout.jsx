import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
    Box,
    Drawer,
    AppBar,
    Toolbar,
    List,
    Typography,
    Divider,
    IconButton,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Avatar,
    Menu,
    MenuItem,
    Badge,
    Snackbar,
    Alert
} from '@mui/material';
import {
    Menu as MenuIcon,
    Dashboard as DashboardIcon,
    Warning as AlertIcon,
    People as PeopleIcon,
    Map as MapIcon,
    Settings as SettingsIcon,
    Notifications as NotificationsIcon,
    Logout as LogoutIcon,
    Security as SecurityIcon
} from '@mui/icons-material';
import socket from '../services/socket';

const drawerWidth = 260;

const DashboardLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [anchorEl, setAnchorEl] = useState(null);
    const [notificationCount, setNotificationCount] = useState(0);
    const [newAlert, setNewAlert] = useState(null);

    useEffect(() => {
        // Listen for new alerts
        socket.on('new_alert', (alert) => {
            console.log('New Alert Received:', alert);
            console.log('Setting notification count...');
            setNotificationCount(prev => {
                console.log('Notification count updated:', prev + 1);
                return prev + 1;
            });
            console.log('Setting newAlert state...');
            setNewAlert(alert);
            console.log('newAlert state set to:', alert);

            // Optional: Play a sound
            // const audio = new Audio('/alert.mp3');
            // audio.play().catch(e => console.log('Audio play failed', e));
        });

        return () => {
            socket.off('new_alert');
        };
    }, []);

    const handleMenu = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const handleAlertClose = () => {
        setNewAlert(null);
    };

    const menuItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
        { text: 'Alerts & Incidents', icon: <AlertIcon />, path: '/alerts' },
        { text: 'Tourist Registry', icon: <PeopleIcon />, path: '/tourists' },
        { text: 'Live Map', icon: <MapIcon />, path: '/map' },
        { text: 'Settings', icon: <SettingsIcon />, path: '/settings' },
    ];

    return (
        <Box sx={{ display: 'flex' }}>
            <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
                <Toolbar>
                    <SecurityIcon sx={{ mr: 2, fontSize: 32 }} />
                    <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
                        Tourist Safety Command Center
                    </Typography>

                    <IconButton color="inherit" sx={{ mr: 2 }}>
                        <Badge badgeContent={notificationCount} color="error">
                            <NotificationsIcon />
                        </Badge>
                    </IconButton>

                    <IconButton onClick={handleMenu} sx={{ p: 0 }}>
                        <Avatar alt="Officer" src="/static/images/avatar/2.jpg" />
                    </IconButton>
                    <Menu
                        id="menu-appbar"
                        anchorEl={anchorEl}
                        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                        keepMounted
                        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                        open={Boolean(anchorEl)}
                        onClose={handleClose}
                    >
                        <MenuItem onClick={handleClose}>Profile</MenuItem>
                        <MenuItem onClick={handleLogout}>
                            <ListItemIcon>
                                <LogoutIcon fontSize="small" />
                            </ListItemIcon>
                            Logout
                        </MenuItem>
                    </Menu>
                </Toolbar>
            </AppBar>

            <Drawer
                variant="permanent"
                sx={{
                    width: drawerWidth,
                    flexShrink: 0,
                    [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
                }}
            >
                <Toolbar />
                <Box sx={{ overflow: 'auto', mt: 2 }}>
                    <List>
                        {menuItems.map((item) => (
                            <ListItem key={item.text} disablePadding>
                                <ListItemButton
                                    selected={location.pathname === item.path}
                                    onClick={() => navigate(item.path)}
                                    sx={{
                                        borderRadius: '0 24px 24px 0',
                                        mr: 2,
                                        mb: 1,
                                        '&.Mui-selected': {
                                            backgroundColor: 'primary.main',
                                            color: 'white',
                                            '&:hover': { backgroundColor: 'primary.dark' },
                                            '& .MuiListItemIcon-root': { color: 'white' }
                                        }
                                    }}
                                >
                                    <ListItemIcon sx={{ color: location.pathname === item.path ? 'white' : 'inherit' }}>
                                        {item.icon}
                                    </ListItemIcon>
                                    <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: 500 }} />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>
                </Box>
            </Drawer>

            <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: 'background.default', minHeight: '100vh' }}>
                <Toolbar />
                <Outlet />
            </Box>

            {/* Real-time Alert Notification */}
            <Snackbar
                open={!!newAlert}
                autoHideDuration={6000}
                onClose={handleAlertClose}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert onClose={handleAlertClose} severity="error" variant="filled" sx={{ width: '100%' }}>
                    <strong>EMERGENCY ALERT:</strong> {newAlert?.type} - {newAlert?.description}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default DashboardLayout;
