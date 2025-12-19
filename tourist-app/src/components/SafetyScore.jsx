import React from 'react';
import { Box, Typography, CircularProgress, Card, CardContent } from '@mui/material';
import { Shield, Security } from '@mui/icons-material';

const SafetyScore = ({ score, level }) => {
    // Determine color based on level
    const getColor = (level) => {
        switch (level) {
            case 'SAFE': return 'success';
            case 'LOW': return 'success';
            case 'MEDIUM': return 'warning';
            case 'HIGH': return 'error';
            case 'CRITICAL': return 'error';
            default: return 'primary';
        }
    };

    const color = getColor(level);

    return (
        <Card sx={{ mb: 2, borderRadius: 4, bgcolor: 'background.paper', boxShadow: 3 }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2 }}>
                <Box>
                    <Typography variant="overline" color="text.secondary">
                        Current Status
                    </Typography>
                    <Typography variant="h6" fontWeight="bold" color={`${color}.main`}>
                        {level || 'CALCULATING...'}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Security fontSize="small" color="action" />
                        <Typography variant="caption" color="text.secondary">
                            AI Monitored
                        </Typography>
                    </Box>
                </Box>

                <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                    <CircularProgress
                        variant="determinate"
                        value={100}
                        size={60}
                        thickness={4}
                        sx={{ color: (theme) => theme.palette.grey[200] }}
                    />
                    <CircularProgress
                        variant="determinate"
                        value={score || 0}
                        color={color}
                        size={60}
                        thickness={4}
                        sx={{ position: 'absolute', left: 0 }}
                    />
                    <Box
                        sx={{
                            top: 0,
                            left: 0,
                            bottom: 0,
                            right: 0,
                            position: 'absolute',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Typography variant="caption" component="div" color="text.secondary" fontWeight="bold">
                            {score || '-'}
                        </Typography>
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};

export default SafetyScore;
