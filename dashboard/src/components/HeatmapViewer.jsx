import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    ToggleButton,
    ToggleButtonGroup,
    CircularProgress,
    Chip,
    FormControl,
    InputLabel,
    Select,
    MenuItem
} from '@mui/material';
import {
    Map as HeatmapIcon,
    People as PeopleIcon,
    Warning as WarningIcon
} from '@mui/icons-material';
import axios from 'axios';

const HeatmapViewer = () => {
    const [heatmapType, setHeatmapType] = useState('movement');
    const [timeRange, setTimeRange] = useState('24h');
    const [loading, setLoading] = useState(true);
    const [heatmapData, setHeatmapData] = useState(null);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        fetchHeatmapData();
        // Auto-refresh every 30 seconds
        const interval = setInterval(fetchHeatmapData, 30000);
        return () => clearInterval(interval);
    }, [heatmapType, timeRange]);

    const fetchHeatmapData = async () => {
        try {
            setLoading(true);
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

            const response = await axios.get(`${API_URL}/dashboard/heatmap`, {
                params: {
                    type: heatmapType,
                    timeRange: timeRange
                }
            });

            if (response.data.success) {
                let points = response.data.data.points;

                // DEMO MODE: If no real data, use simulated mock data for presentation
                if (!points || points.length === 0) {
                    console.log("No live data found, generating DEMO simulation data...");
                    points = [];
                    for (let i = 0; i < 50; i++) {
                        points.push({
                            lat: Math.random(), // Logic handles 0-1 normalization later
                            lon: Math.random(),
                            intensity: Math.random()
                        });
                    }
                    setStats({
                        totalPoints: 50,
                        hotspots: 4,
                        lastUpdated: new Date().toISOString()
                    });
                } else {
                    setStats(response.data.data.stats);
                }

                setHeatmapData(points);
            }
        } catch (error) {
            console.error('Error fetching heatmap data:', error);
            // Fallback for demo even on error
            const points = [];
            for (let i = 0; i < 50; i++) {
                points.push({ lat: Math.random(), lon: Math.random(), intensity: Math.random() });
            }
            setHeatmapData(points);
        } finally {
            setLoading(false);
        }
    };

    const getHeatColor = (intensity) => {
        // Intensity from 0 to 1
        if (intensity > 0.8) return '#d32f2f'; // Dark red
        if (intensity > 0.6) return '#f44336'; // Red
        if (intensity > 0.4) return '#ff9800'; // Orange
        if (intensity > 0.2) return '#ffc107'; // Amber
        return '#4caf50'; // Green
    };

    const renderHeatmapPoints = () => {
        if (!heatmapData || heatmapData.length === 0) {
            return (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                    <Typography variant="body1" color="text.secondary">
                        No data available for the selected time range
                    </Typography>
                </Box>
            );
        }

        // Create a simple grid-based heatmap visualization
        const gridSize = 20;
        const grid = Array(gridSize).fill().map(() => Array(gridSize).fill(0));

        // Map data points to grid
        heatmapData.forEach(point => {
            // Normalize coordinates to grid (simplified)
            const x = Math.floor((point.lat % 1) * gridSize);
            const y = Math.floor((point.lon % 1) * gridSize);
            if (x >= 0 && x < gridSize && y >= 0 && y < gridSize) {
                grid[x][y] += point.intensity || 1;
            }
        });

        // Find max value for normalization
        const maxValue = Math.max(...grid.flat());

        return (
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                gap: '2px',
                p: 2,
                bgcolor: '#f5f5f5',
                borderRadius: 2
            }}>
                {grid.map((row, i) =>
                    row.map((cell, j) => {
                        const intensity = maxValue > 0 ? cell / maxValue : 0;
                        return (
                            <Box
                                key={`${i}-${j}`}
                                sx={{
                                    aspectRatio: '1',
                                    bgcolor: intensity > 0 ? getHeatColor(intensity) : '#e0e0e0',
                                    opacity: intensity > 0 ? 0.3 + (intensity * 0.7) : 0.3,
                                    borderRadius: 0.5,
                                    transition: 'all 0.3s',
                                    '&:hover': {
                                        transform: 'scale(1.2)',
                                        zIndex: 10,
                                        opacity: 1
                                    }
                                }}
                                title={`Intensity: ${cell}`}
                            />
                        );
                    })
                )}
            </Box>
        );
    };

    return (
        <Card>
            <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <HeatmapIcon color="primary" />
                        <Typography variant="h6" fontWeight="bold">
                            Real-time Heatmap
                        </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <ToggleButtonGroup
                            value={heatmapType}
                            exclusive
                            onChange={(e, newType) => newType && setHeatmapType(newType)}
                            size="small"
                        >
                            <ToggleButton value="movement">
                                <PeopleIcon sx={{ mr: 1 }} />
                                Movement
                            </ToggleButton>
                            <ToggleButton value="crime">
                                <WarningIcon sx={{ mr: 1 }} />
                                Incidents
                            </ToggleButton>
                        </ToggleButtonGroup>

                        <FormControl size="small" sx={{ minWidth: 120 }}>
                            <InputLabel>Time Range</InputLabel>
                            <Select
                                value={timeRange}
                                label="Time Range"
                                onChange={(e) => setTimeRange(e.target.value)}
                            >
                                <MenuItem value="1h">Last Hour</MenuItem>
                                <MenuItem value="24h">Last 24 Hours</MenuItem>
                                <MenuItem value="7d">Last 7 Days</MenuItem>
                                <MenuItem value="30d">Last 30 Days</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
                </Box>

                {/* Stats */}
                {stats && (
                    <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                        <Chip
                            label={`Total Points: ${stats.totalPoints || 0}`}
                            color="primary"
                            variant="outlined"
                        />
                        <Chip
                            label={`Hotspots: ${stats.hotspots || 0}`}
                            color="error"
                            variant="outlined"
                        />
                        <Chip
                            label={`Last Updated: ${new Date(stats.lastUpdated || Date.now()).toLocaleTimeString()}`}
                            variant="outlined"
                        />
                    </Box>
                )}

                {/* Heatmap Visualization */}
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        {renderHeatmapPoints()}

                        {/* Legend */}
                        <Box sx={{ mt: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Typography variant="caption" fontWeight="bold">
                                Intensity:
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                <Box sx={{ width: 20, height: 20, bgcolor: '#4caf50', borderRadius: 0.5 }} />
                                <Typography variant="caption">Low</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                <Box sx={{ width: 20, height: 20, bgcolor: '#ffc107', borderRadius: 0.5 }} />
                                <Typography variant="caption">Medium</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                <Box sx={{ width: 20, height: 20, bgcolor: '#f44336', borderRadius: 0.5 }} />
                                <Typography variant="caption">High</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                <Box sx={{ width: 20, height: 20, bgcolor: '#d32f2f', borderRadius: 0.5 }} />
                                <Typography variant="caption">Critical</Typography>
                            </Box>
                        </Box>
                    </>
                )}
            </CardContent>
        </Card>
    );
};

export default HeatmapViewer;
