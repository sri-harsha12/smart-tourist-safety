import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    LinearProgress,
    Chip,
    Grid,
    Divider,
    IconButton,
    Collapse
} from '@mui/material';
import {
    Shield as ShieldIcon,
    TrendingUp as TrendingUpIcon,
    TrendingDown as TrendingDownIcon,
    ExpandMore as ExpandMoreIcon,
    LocationOn as LocationIcon,
    AccessTime as TimeIcon,
    Warning as WarningIcon
} from '@mui/icons-material';

const RealTimeSafetyDashboard = ({ safetyData, location }) => {
    const [expanded, setExpanded] = useState(false);
    const [trend, setTrend] = useState('stable');

    useEffect(() => {
        // Determine trend based on score
        if (safetyData?.score >= 80) {
            setTrend('improving');
        } else if (safetyData?.score < 60) {
            setTrend('declining');
        } else {
            setTrend('stable');
        }
    }, [safetyData]);

    if (!safetyData) {
        return (
            <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <ShieldIcon sx={{ fontSize: 40, color: 'white' }} />
                        <Box sx={{ flexGrow: 1 }}>
                            <Typography variant="h6" color="white" fontWeight="bold">
                                Calculating Safety Score...
                            </Typography>
                            <LinearProgress sx={{ mt: 1, bgcolor: 'rgba(255,255,255,0.3)' }} />
                        </Box>
                    </Box>
                </CardContent>
            </Card>
        );
    }

    const { score, level, factors, last_updated } = safetyData;

    const getLevelColor = (level) => {
        switch (level) {
            case 'SAFE': return { bg: '#4caf50', text: 'white' };
            case 'LOW': return { bg: '#8bc34a', text: 'white' };
            case 'MEDIUM': return { bg: '#ff9800', text: 'white' };
            case 'HIGH': return { bg: '#f44336', text: 'white' };
            case 'CRITICAL': return { bg: '#d32f2f', text: 'white' };
            default: return { bg: '#2196f3', text: 'white' };
        }
    };

    const levelColors = getLevelColor(level);

    const getTrendIcon = () => {
        if (trend === 'improving') return <TrendingUpIcon sx={{ color: '#4caf50' }} />;
        if (trend === 'declining') return <TrendingDownIcon sx={{ color: '#f44336' }} />;
        return null;
    };

    return (
        <Card
            sx={{
                mb: 3,
                background: `linear-gradient(135deg, ${levelColors.bg} 0%, ${levelColors.bg}dd 100%)`,
                color: levelColors.text,
                boxShadow: 3
            }}
        >
            <CardContent>
                {/* Main Score Display */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <ShieldIcon sx={{ fontSize: 50 }} />
                        <Box>
                            <Typography variant="overline" sx={{ opacity: 0.9 }}>
                                Real-time Safety Score
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="h3" fontWeight="bold">
                                    {score}
                                </Typography>
                                <Typography variant="h6" sx={{ opacity: 0.8 }}>
                                    / 100
                                </Typography>
                                {getTrendIcon()}
                            </Box>
                            <Chip
                                label={level}
                                size="small"
                                sx={{
                                    mt: 0.5,
                                    bgcolor: 'rgba(255,255,255,0.3)',
                                    color: 'white',
                                    fontWeight: 'bold'
                                }}
                            />
                        </Box>
                    </Box>

                    <IconButton
                        onClick={() => setExpanded(!expanded)}
                        sx={{
                            color: 'white',
                            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.3s'
                        }}
                    >
                        <ExpandMoreIcon />
                    </IconButton>
                </Box>

                {/* Progress Bar */}
                <Box sx={{ mb: 2 }}>
                    <LinearProgress
                        variant="determinate"
                        value={score}
                        sx={{
                            height: 8,
                            borderRadius: 4,
                            bgcolor: 'rgba(255,255,255,0.3)',
                            '& .MuiLinearProgress-bar': {
                                bgcolor: 'white'
                            }
                        }}
                    />
                </Box>

                {/* Quick Stats */}
                <Grid container spacing={1} sx={{ mb: 1 }}>
                    <Grid item xs={6}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <LocationIcon fontSize="small" sx={{ opacity: 0.8 }} />
                            <Typography variant="caption" sx={{ opacity: 0.9 }}>
                                {location ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}` : 'Getting location...'}
                            </Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={6}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, justifyContent: 'flex-end' }}>
                            <TimeIcon fontSize="small" sx={{ opacity: 0.8 }} />
                            <Typography variant="caption" sx={{ opacity: 0.9 }}>
                                {last_updated ? new Date(last_updated).toLocaleTimeString() : 'Just now'}
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>

                {/* Expanded Details */}
                <Collapse in={expanded}>
                    <Divider sx={{ my: 2, bgcolor: 'rgba(255,255,255,0.3)' }} />

                    <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                        Risk Factors Analysis
                    </Typography>

                    {factors && factors.length > 0 ? (
                        <Box sx={{ mt: 1 }}>
                            {factors.map((factor, index) => (
                                <Box
                                    key={index}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        mb: 1,
                                        p: 1,
                                        bgcolor: 'rgba(255,255,255,0.1)',
                                        borderRadius: 1
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <WarningIcon fontSize="small" />
                                        <Typography variant="body2">
                                            {factor.name || factor}
                                        </Typography>
                                    </Box>
                                    <Chip
                                        label={factor.impact || 'Medium'}
                                        size="small"
                                        sx={{
                                            bgcolor: 'rgba(255,255,255,0.2)',
                                            color: 'white'
                                        }}
                                    />
                                </Box>
                            ))}
                        </Box>
                    ) : (
                        <Typography variant="body2" sx={{ opacity: 0.8, fontStyle: 'italic' }}>
                            No significant risk factors detected. You're in a safe area!
                        </Typography>
                    )}

                    <Box sx={{ mt: 2, p: 1.5, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 1 }}>
                        <Typography variant="caption" fontWeight="bold" display="block" gutterBottom>
                            💡 Safety Tips:
                        </Typography>
                        <Typography variant="caption" component="ul" sx={{ pl: 2, mb: 0 }}>
                            <li>Keep your phone charged and emergency contacts ready</li>
                            <li>Share your location with trusted contacts</li>
                            <li>Stay in well-lit, populated areas after dark</li>
                            <li>Trust your instincts - if something feels wrong, leave</li>
                        </Typography>
                    </Box>
                </Collapse>
            </CardContent>
        </Card>
    );
};

export default RealTimeSafetyDashboard;
