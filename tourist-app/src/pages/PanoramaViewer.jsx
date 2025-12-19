import React, { useState, useEffect } from 'react';
import { Box, Typography, Container, Card, CardContent, Grid, IconButton, Fade, Button } from '@mui/material';
import { ArrowBack, Streetview } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { Pannellum } from "pannellum-react";

const PanoramaViewer = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [panoramaUrl, setPanoramaUrl] = useState(null);
    const [error, setError] = useState(null);

    // database of known 360 images (Proxy through wsrv.nl to fix CORS)
    const knownPanoramas = {
        "taj mahal": "https://wsrv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Taj_Mahal_North_Sunset_Panorama_equirectangular.jpg/2560px-Taj_Mahal_North_Sunset_Panorama_equirectangular.jpg&output=jpg",
        "agra": "https://wsrv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Taj_Mahal_North_Sunset_Panorama_equirectangular.jpg/2560px-Taj_Mahal_North_Sunset_Panorama_equirectangular.jpg&output=jpg",
        "eifel tower": "https://wsrv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Tour_Eiffel_Wikimedia_Commons.jpg/2560px-Tour_Eiffel_Wikimedia_Commons.jpg&output=jpg",
        "paris": "https://wsrv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Tour_Eiffel_Wikimedia_Commons.jpg/2560px-Tour_Eiffel_Wikimedia_Commons.jpg&output=jpg",
        "london": "https://wsrv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Trafalgar_Square_360_Panorama_-_Mar_2010.jpg/2560px-Trafalgar_Square_360_Panorama_-_Mar_2010.jpg&output=jpg",
        "trafalgar square": "https://wsrv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Trafalgar_Square_360_Panorama_-_Mar_2010.jpg/2560px-Trafalgar_Square_360_Panorama_-_Mar_2010.jpg&output=jpg"
    };

    const handleSearch = () => {
        if (!searchQuery.trim()) return;

        setError(null);
        setPanoramaUrl(null);

        const query = searchQuery.toLowerCase().trim();

        // Check for specific 360 image match
        const match = Object.keys(knownPanoramas).find(key => key.includes(query) || query.includes(key));

        if (match) {
            setPanoramaUrl(knownPanoramas[match]);
        } else {
            // Fallback to Google Maps Embed for unknown cities
            // logic handled in render
        }
    };

    return (
        <Container maxWidth={false} sx={{ py: 4, height: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
                <IconButton onClick={() => navigate('/home')} sx={{ mr: 2, bgcolor: 'white', '&:hover': { bgcolor: '#f5f5f5' } }}>
                    <ArrowBack />
                </IconButton>
                <Typography variant="h4" fontWeight="bold" sx={{ color: 'white', textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
                    360° City Explorer
                </Typography>
            </Box>

            {/* Search Section */}
            <Card sx={{ mb: 4, p: 1, maxWidth: 600, mx: 'auto', width: '100%', borderRadius: 3, boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <input
                        type="text"
                        placeholder="Enter place name (e.g., Ongole, Taj Mahal)"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        style={{
                            flex: 1,
                            padding: '12px 16px',
                            border: 'none',
                            outline: 'none',
                            fontSize: '16px',
                            borderRadius: '8px'
                        }}
                    />
                    <button
                        onClick={handleSearch}
                        style={{
                            padding: '10px 24px',
                            backgroundColor: '#667eea',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '15px'
                        }}
                    >
                        Explore
                    </button>
                </Box>
            </Card>

            {/* Viewer Section */}
            <Fade in={true}>
                <Box sx={{ flexGrow: 1, bgcolor: 'black', borderRadius: 4, overflow: 'hidden', position: 'relative', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
                    {panoramaUrl ? (
                        <>
                            <Pannellum
                                width="100%"
                                height="100%"
                                image={panoramaUrl}
                                pitch={10}
                                yaw={180}
                                hfov={110}
                                autoLoad
                                showZoomCtrl={true}
                                onLoad={() => {
                                    console.log("Panorama loaded");
                                }}
                            />
                            <Box sx={{
                                position: 'absolute',
                                bottom: 20,
                                left: 20,
                                bgcolor: 'rgba(0,0,0,0.7)',
                                p: 2,
                                borderRadius: 2,
                                color: 'white',
                                backdropFilter: 'blur(5px)'
                            }}>
                                <Typography variant="h6" fontWeight="bold">
                                    {searchQuery.toUpperCase()}
                                </Typography>
                                <Typography variant="caption">
                                    360° Panoramic View
                                </Typography>
                            </Box>
                        </>
                    ) : (
                        searchQuery ? (
                            // Fallback Map for Unknown Cities (Ongole, etc.)
                            <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
                                <iframe
                                    title="Map View"
                                    width="100%"
                                    height="100%"
                                    frameBorder="0"
                                    style={{ border: 0 }}
                                    src={`https://maps.google.com/maps?q=${encodeURIComponent(searchQuery)}&t=k&z=15&ie=UTF8&iwloc=&output=embed`}
                                    allowFullScreen
                                />
                                <Button
                                    variant="contained"
                                    startIcon={<Streetview />}
                                    onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}&layer=c`, '_blank')}
                                    sx={{
                                        position: 'absolute',
                                        bottom: 30,
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        bgcolor: '#ff9800',
                                        color: 'white',
                                        fontWeight: 'bold',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                                        '&:hover': {
                                            bgcolor: '#f57c00',
                                            transform: 'translateX(-50%) scale(1.05)'
                                        }
                                    }}
                                >
                                    Open Street View
                                </Button>
                            </Box>
                        ) : (
                            // Initial State
                            <Box sx={{
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                opacity: 0.7
                            }}>
                                <Typography variant="h5">Start Exploring</Typography>
                                <Typography variant="body1">Enter a city name above to visit virtually</Typography>
                            </Box>
                        )
                    )}
                </Box>
            </Fade>

            {!panoramaUrl && !searchQuery && ( // Changed from !error to !searchQuery to reflect new logic
                <Box sx={{ textAlign: 'center', color: 'white', mt: 4, opacity: 0.8 }}>
                    <Typography variant="h6">Try searching for:</Typography>
                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 2 }}>
                        {['Taj Mahal', 'Paris', 'London'].map(city => (
                            <div
                                key={city}
                                onClick={() => { setSearchQuery(city); handleSearch(); }}
                                style={{
                                    padding: '8px 16px',
                                    background: 'rgba(255,255,255,0.2)',
                                    borderRadius: '20px',
                                    cursor: 'pointer',
                                    fontWeight: 'bold'
                                }}
                            >
                                {city}
                            </div>
                        ))}
                    </Box>
                </Box>
            )}
        </Container>
    );
};

export default PanoramaViewer;
