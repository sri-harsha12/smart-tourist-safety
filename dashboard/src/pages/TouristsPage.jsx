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
    Avatar,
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
    Map,
    Refresh,
    PersonAdd,
    Phone,
    Email,
    Home,
    VerifiedUser,
    GppBad,
    Security,
    Assignment
} from '@mui/icons-material';
import { touristService } from '../services/api';

const TouristsPage = () => {
    const [tourists, setTourists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [openDialog, setOpenDialog] = useState(false);
    const [selectedTourist, setSelectedTourist] = useState(null);
    const [verificationResult, setVerificationResult] = useState(null); // null, 'verified', 'tampered'
    const [verifying, setVerifying] = useState(false);
    const navigate = useNavigate();

    const handleViewDetails = (tourist) => {
        setSelectedTourist(tourist);
        setOpenDialog(true);
        setVerificationResult(null); // Reset on open
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedTourist(null);
        setVerificationResult(null);
    };

    const handleVerifyBlockchain = async () => {
        if (!selectedTourist?.blockchain_hash) return;
        setVerifying(true);
        try {
            const response = await touristService.verify(selectedTourist.blockchain_hash);
            if (response.data.verified) {
                setVerificationResult('verified');
            } else {
                setVerificationResult('tampered');
            }
        } catch (error) {
            console.error('Verification failed', error);
            setVerificationResult('error');
        } finally {
            setVerifying(false);
        }
    };

    const fetchTourists = async () => {
        setLoading(true);
        try {
            const response = await touristService.getAll();
            setTourists(response.data.data.tourists || []);
            setError('');
        } catch (err) {
            console.error('Error fetching tourists:', err);
            setError(err.response?.data?.message || err.message || 'Failed to load tourists');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTourists();
    }, []);

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold">Tourist Registry</Typography>
                <Box>
                    <Button
                        startIcon={<Refresh />}
                        variant="outlined"
                        onClick={fetchTourists}
                        sx={{ mr: 2 }}
                    >
                        Refresh
                    </Button>
                    <Button
                        startIcon={<PersonAdd />}
                        variant="contained"
                    >
                        Add Tourist
                    </Button>
                </Box>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                <TableContainer sx={{ maxHeight: 600 }}>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell>Tourist</TableCell>
                                <TableCell>Nationality</TableCell>
                                <TableCell>Passport / ID</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Arrival</TableCell>
                                <TableCell>Departure</TableCell>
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
                            ) : tourists.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                                        <Typography color="textSecondary">No tourists registered yet</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                tourists.map((tourist) => (
                                    <TableRow hover key={tourist.id}>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <Avatar>{tourist.name.charAt(0)}</Avatar>
                                                <Box>
                                                    <Typography fontWeight="500">{tourist.name}</Typography>
                                                    <Typography variant="caption" color="textSecondary">{tourist.email}</Typography>
                                                </Box>
                                            </Box>
                                        </TableCell>
                                        <TableCell>{tourist.nationality}</TableCell>
                                        <TableCell>{tourist.passport_number || tourist.aadhaar_number}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={tourist.status || 'ACTIVE'}
                                                color="success"
                                                size="small"
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        <TableCell>{new Date(tourist.arrival_date).toLocaleDateString()}</TableCell>
                                        <TableCell>{new Date(tourist.departure_date).toLocaleDateString()}</TableCell>
                                        <TableCell>
                                            <IconButton
                                                size="small"
                                                color="primary"
                                                onClick={() => handleViewDetails(tourist)}
                                            >
                                                <Visibility />
                                            </IconButton>
                                            <IconButton
                                                size="small"
                                                color="secondary"
                                                onClick={() => navigate(`/map?touristId=${tourist.id}`)}
                                                title="Locate on Map"
                                            >
                                                <Map />
                                            </IconButton>
                                            <IconButton
                                                size="small"
                                                color="warning"
                                                onClick={() => navigate(`/investigation/${tourist.id}`)}
                                                title="View Case File"
                                            >
                                                <Assignment />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ width: 56, height: 56 }}>{selectedTourist?.name.charAt(0)}</Avatar>
                    <Box>
                        <Typography variant="h6">{selectedTourist?.name}</Typography>
                        <Chip label={selectedTourist?.status || 'ACTIVE'} color="success" size="small" variant="outlined" />
                    </Box>
                </DialogTitle>
                <Divider />
                <DialogContent>
                    {selectedTourist && (
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle2" color="textSecondary">Personal Information</Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                    <Email fontSize="small" color="action" />
                                    <Typography variant="body2">{selectedTourist.email}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                    <Phone fontSize="small" color="action" />
                                    <Typography variant="body2">{selectedTourist.phone_number}</Typography>
                                </Box>
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                    <strong>Nationality:</strong> {selectedTourist.nationality}
                                </Typography>
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                    <strong>Passport/ID:</strong> {selectedTourist.passport_number || selectedTourist.aadhaar_number}
                                </Typography>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle2" color="textSecondary">Travel Details</Typography>
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                    <strong>Arrival:</strong> {new Date(selectedTourist.arrival_date).toLocaleDateString()}
                                </Typography>
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                    <strong>Departure:</strong> {new Date(selectedTourist.departure_date).toLocaleDateString()}
                                </Typography>

                                <Typography variant="subtitle2" color="textSecondary" sx={{ mt: 3 }}>Emergency Contact</Typography>
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                    <strong>Name:</strong> {selectedTourist.emergency_contact_name}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                    <Phone fontSize="small" color="action" />
                                    <Typography variant="body2">{selectedTourist.emergency_contact_phone}</Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="subtitle2" color="textSecondary">Accommodation</Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                    <Home fontSize="small" color="action" />
                                    <Typography variant="body2">{selectedTourist.local_address}</Typography>
                                </Box>
                            </Grid>

                            <Grid item xs={12}>
                                <Divider sx={{ my: 1 }} />
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 2 }}>
                                    <Box>
                                        <Typography variant="subtitle2" color="textSecondary">Blockchain Digital ID</Typography>
                                        <Typography variant="caption" sx={{ fontFamily: 'monospace', bgcolor: 'rgba(0,0,0,0.05)', p: 0.5, borderRadius: 1 }}>
                                            {selectedTourist.blockchain_hash || 'Pending Registration'}
                                        </Typography>
                                    </Box>
                                    {verificationResult && (
                                        <Chip
                                            icon={verificationResult === 'verified' ? <VerifiedUser /> : <GppBad />}
                                            label={verificationResult === 'verified' ? "Identity Verified" : "Tamper Detected"}
                                            color={verificationResult === 'verified' ? "success" : "error"}
                                            variant="filled"
                                        />
                                    )}
                                </Box>
                            </Grid>
                        </Grid>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Close</Button>
                    {selectedTourist?.blockchain_hash && (
                        <Button
                            variant="outlined"
                            color="info"
                            startIcon={verifying ? <CircularProgress size={20} /> : <Security />}
                            onClick={handleVerifyBlockchain}
                            disabled={verifying}
                        >
                            Verify Identity
                        </Button>
                    )}
                    <Button
                        variant="outlined"
                        startIcon={<Assignment />}
                        onClick={() => {
                            navigate(`/investigation/${selectedTourist?.id}`);
                        }}
                    >
                        View Case File
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<Map />}
                        onClick={() => {
                            navigate(`/map?touristId=${selectedTourist?.id}`);
                        }}
                    >
                        Locate on Map
                    </Button>
                </DialogActions>
            </Dialog>
        </Box >
    );
};

export default TouristsPage;
