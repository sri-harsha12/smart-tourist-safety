import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    IconButton,
    Button,
    CircularProgress,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Divider,
    Grid
} from '@mui/material';
import {
    Visibility,
    CheckCircle,
    Warning,
    Error as ErrorIcon,
    Refresh,
    Map as MapIcon
} from '@mui/icons-material';
import { alertService } from '../services/api';

const AlertsPage = () => {
    const navigate = useNavigate();
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedAlert, setSelectedAlert] = useState(null);

    const handleViewDetails = (alert) => {
        setSelectedAlert(alert);
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedAlert(null);
    };

    const fetchAlerts = async () => {
        setLoading(true);
        try {
            const response = await alertService.getAll();
            setAlerts(response.data.data.alerts || []);
            setError('');
        } catch (err) {
            console.error('Error fetching alerts:', err);
            setError(err.response?.data?.message || err.message || 'Failed to load alerts');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
    }, []);

    const getSeverityColor = (severity) => {
        switch (severity?.toUpperCase()) {
            case 'CRITICAL': return 'error';
            case 'HIGH': return 'warning';
            case 'MEDIUM': return 'info';
            default: return 'default';
        }
    };

    const getStatusColor = (status) => {
        switch (status?.toUpperCase()) {
            case 'ACTIVE': return 'error';
            case 'RESOLVED': return 'success';
            case 'INVESTIGATING': return 'warning';
            default: return 'default';
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold">Alerts & Incidents</Typography>
                <Button
                    startIcon={<Refresh />}
                    variant="outlined"
                    onClick={fetchAlerts}
                >
                    Refresh
                </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                <TableContainer sx={{ maxHeight: 600 }}>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell>Type</TableCell>
                                <TableCell>Severity</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>Location</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Time</TableCell>
                                <TableCell>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                                        <CircularProgress />
                                    </TableCell>
                                </TableRow>
                            ) : alerts.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                                        <Typography color="textSecondary">No alerts found</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                alerts.map((alert) => (
                                    <TableRow hover key={alert.id}>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                {alert.type === 'PANIC_BUTTON' ? <ErrorIcon color="error" /> : <Warning color="warning" />}
                                                <Typography fontWeight="500">{alert.type.replace('_', ' ')}</Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={alert.severity}
                                                color={getSeverityColor(alert.severity)}
                                                size="small"
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        <TableCell sx={{ maxWidth: 300 }}>
                                            <Typography noWrap variant="body2">{alert.description}</Typography>
                                        </TableCell>
                                        <TableCell>
                                            {alert.location?.address || `${alert.location?.latitude}, ${alert.location?.longitude}`}
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={alert.status}
                                                color={getStatusColor(alert.status)}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {new Date(alert.created_at).toLocaleString()}
                                        </TableCell>
                                        <TableCell>
                                            <IconButton
                                                size="small"
                                                color="primary"
                                                title="View Details"
                                                onClick={() => handleViewDetails(alert)}
                                            >
                                                <Visibility />
                                            </IconButton>
                                            <IconButton
                                                size="small"
                                                color="secondary"
                                                title="View on Map"
                                                onClick={() => navigate(`/map?lat=${alert.location?.latitude}&lng=${alert.location?.longitude}`)}
                                            >
                                                <MapIcon />
                                            </IconButton>
                                            {alert.status !== 'RESOLVED' && (
                                                <IconButton
                                                    size="small"
                                                    color="success"
                                                    title="Mark Resolved"
                                                    onClick={async () => {
                                                        try {
                                                            await alertService.updateStatus(alert.id, 'RESOLVED');
                                                            fetchAlerts();
                                                        } catch (e) {
                                                            console.error('Failed to resolve', e);
                                                        }
                                                    }}
                                                >
                                                    <CheckCircle />
                                                </IconButton>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {selectedAlert?.type === 'PANIC_BUTTON' ? <ErrorIcon color="error" /> : <Warning color="warning" />}
                        <Typography variant="h6">Alert Details</Typography>
                    </Box>
                    <Chip
                        label={selectedAlert?.status}
                        color={getStatusColor(selectedAlert?.status)}
                        size="small"
                    />
                </DialogTitle>
                <Divider />
                <DialogContent>
                    {selectedAlert && (
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle2" color="textSecondary">Type</Typography>
                                <Typography variant="body1" gutterBottom>{selectedAlert.type.replace('_', ' ')}</Typography>

                                <Typography variant="subtitle2" color="textSecondary" sx={{ mt: 2 }}>Description</Typography>
                                <Typography variant="body1" gutterBottom>{selectedAlert.description}</Typography>

                                <Typography variant="subtitle2" color="textSecondary" sx={{ mt: 2 }}>Time</Typography>
                                <Typography variant="body1" gutterBottom>{new Date(selectedAlert.created_at).toLocaleString()}</Typography>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle2" color="textSecondary">Location</Typography>
                                <Typography variant="body1" gutterBottom>
                                    {selectedAlert.location?.address || `${selectedAlert.location?.latitude}, ${selectedAlert.location?.longitude}`}
                                </Typography>

                                <Typography variant="subtitle2" color="textSecondary" sx={{ mt: 2 }}>Tourist Details</Typography>
                                <Typography variant="body1">{selectedAlert.tourist_name || 'Unknown'}</Typography>
                                <Typography variant="body2" color="textSecondary">{selectedAlert.tourist_phone}</Typography>

                                {selectedAlert.risk_factors && (
                                    <Box sx={{ mt: 2 }}>
                                        <Typography variant="subtitle2" color="textSecondary" sx={{ mb: 1 }}>Risk Factors</Typography>
                                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                            {Array.isArray(selectedAlert.risk_factors) ? selectedAlert.risk_factors.map((factor, index) => (
                                                <Chip key={index} label={factor} size="small" color="error" variant="outlined" />
                                            )) : <Typography variant="body2">None</Typography>}
                                        </Box>
                                    </Box>
                                )}
                            </Grid>
                        </Grid>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Close</Button>
                    {selectedAlert?.status !== 'RESOLVED' && (
                        <Button
                            variant="contained"
                            color="success"
                            startIcon={<CheckCircle />}
                            onClick={async () => {
                                try {
                                    await alertService.updateStatus(selectedAlert.id, 'RESOLVED');
                                    handleCloseDialog();
                                    fetchAlerts();
                                } catch (e) {
                                    console.error('Failed to resolve', e);
                                }
                            }}
                        >
                            Mark as Resolved
                        </Button>
                    )}
                    <Button
                        variant="contained"
                        color="secondary"
                        startIcon={<MapIcon />}
                        onClick={() => {
                            navigate(`/map?lat=${selectedAlert.location?.latitude}&lng=${selectedAlert.location?.longitude}`);
                        }}
                    >
                        View on Map
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default AlertsPage;
