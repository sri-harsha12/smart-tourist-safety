import React from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Alert,
    Chip
} from '@mui/material';
import {
    Warning as WarningIcon,
    Navigation as NavigationIcon,
    Phone as PhoneIcon
} from '@mui/icons-material';

const GeofenceAlert = ({ alert, onDismiss, onGetSafeRoute }) => {
    if (!alert) return null;

    const isDanger = alert.type === 'danger';

    return (
        <Dialog
            open={true}
            onClose={onDismiss}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: {
                    bgcolor: isDanger ? '#fff3e0' : '#e3f2fd',
                    border: `3px solid ${isDanger ? '#ff9800' : '#2196f3'}`
                }
            }}
        >
            <DialogTitle sx={{ pb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <WarningIcon
                        sx={{
                            fontSize: 32,
                            color: isDanger ? 'error.main' : 'warning.main',
                            animation: 'pulse 1.5s infinite'
                        }}
                    />
                    <Typography variant="h6" fontWeight="bold">
                        {alert.title}
                    </Typography>
                </Box>
            </DialogTitle>

            <DialogContent>
                <Alert
                    severity={isDanger ? 'error' : 'warning'}
                    sx={{ mb: 2 }}
                >
                    {alert.message}
                </Alert>

                {alert.zone && (
                    <Box sx={{ mt: 2 }}>
                        <Typography variant="subtitle2" gutterBottom>
                            Zone Details:
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                            <Chip
                                label={alert.zone.type || 'High Risk'}
                                color="error"
                                size="small"
                            />
                            <Chip
                                label={alert.zone.severity || 'Critical'}
                                color="error"
                                size="small"
                                variant="outlined"
                            />
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                            {alert.zone.description || 'This area has been marked as high-risk. Please exercise extreme caution.'}
                        </Typography>
                    </Box>
                )}

                <Box sx={{ mt: 3, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
                    <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                        Safety Recommendations:
                    </Typography>
                    <Typography variant="body2" component="ul" sx={{ pl: 2, mb: 0 }}>
                        <li>Stay in well-lit, populated areas</li>
                        <li>Keep emergency contacts ready</li>
                        <li>Consider using safe route navigation</li>
                        <li>Stay alert and trust your instincts</li>
                    </Typography>
                </Box>
            </DialogContent>

            <DialogActions sx={{ p: 2, gap: 1 }}>
                <Button
                    onClick={() => window.location.href = 'tel:100'}
                    startIcon={<PhoneIcon />}
                    color="error"
                    variant="outlined"
                >
                    Call Police (100)
                </Button>
                <Button
                    onClick={() => {
                        onDismiss();
                        if (onGetSafeRoute) {
                            window.location.href = '/navigation';
                        }
                    }}
                    startIcon={<NavigationIcon />}
                    variant="contained"
                    color="primary"
                >
                    Get Safe Route
                </Button>
                <Button onClick={onDismiss} variant="text">
                    Dismiss
                </Button>
            </DialogActions>

            <style>{`
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.5; }
                }
            `}</style>
        </Dialog>
    );
};

export default GeofenceAlert;
