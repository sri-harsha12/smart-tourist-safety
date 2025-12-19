import React, { useEffect, useState } from 'react';
import { Box, Container, IconButton, Typography, AppBar, Toolbar } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import DigitalID from '../components/DigitalID';
import { useTranslation } from 'react-i18next';

const DigitalIDPage = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [tourist, setTourist] = useState(null);

    useEffect(() => {
        const touristData = localStorage.getItem('touristData');
        if (touristData) {
            setTourist(JSON.parse(touristData));
        }
    }, []);

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'transparent' }}>
            <AppBar position="static" sx={{ bgcolor: 'transparent', boxShadow: 'none' }}>
                <Toolbar>
                    <IconButton edge="start" color="inherit" onClick={() => navigate(-1)} sx={{ mr: 2, bgcolor: 'rgba(255,255,255,0.2)' }}>
                        <ArrowBack sx={{ color: 'white' }} />
                    </IconButton>
                    <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 'bold', color: 'white' }}>
                        {t('home.digital_id') || 'Digital Tourist ID'}
                    </Typography>
                </Toolbar>
            </AppBar>

            <Container maxWidth="sm" sx={{ py: 4 }}>
                <Box sx={{ mt: 2 }}>
                    <DigitalID tourist={tourist} />
                </Box>
            </Container>
        </Box>
    );
};

export default DigitalIDPage;
