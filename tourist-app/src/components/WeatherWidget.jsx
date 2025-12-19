import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Card, CardContent, Typography, Grid, Skeleton, Chip } from '@mui/material';
import {
    WbSunny,
    Cloud,
    AcUnit,
    Thunderstorm,
    WaterDrop,
    Air,
    WbCloudy
} from '@mui/icons-material';
import axios from 'axios';

const WeatherWidget = ({ latitude, longitude }) => {
    const { t, i18n } = useTranslation();
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // WMO Weather interpretation codes (http://www.wmo.int/pages/prog/www/IMOP/WMO306/WMO306_vI-1.pdf)
    const getWeatherIcon = (code) => {
        if (code === 0) return <WbSunny sx={{ fontSize: 40, color: '#ffb300' }} />;
        if (code >= 1 && code <= 3) return <WbCloudy sx={{ fontSize: 40, color: '#90a4ae' }} />;
        if (code >= 45 && code <= 48) return <Cloud sx={{ fontSize: 40, color: '#78909c' }} />;
        if (code >= 51 && code <= 67) return <WaterDrop sx={{ fontSize: 40, color: '#4fc3f7' }} />;
        if (code >= 71 && code <= 86) return <AcUnit sx={{ fontSize: 40, color: '#81d4fa' }} />;
        if (code >= 95 && code <= 99) return <Thunderstorm sx={{ fontSize: 40, color: '#5c6bc0' }} />;
        return <WbSunny sx={{ fontSize: 40, color: '#ffb300' }} />;
    };

    const getWeatherDesc = (code) => {
        if (code === 0) return t('weather.desc.clear');
        if (code >= 1 && code <= 3) return t('weather.desc.cloudy');
        if (code >= 45 && code <= 48) return t('weather.desc.foggy');
        if (code >= 51 && code <= 67) return t('weather.desc.rainy');
        if (code >= 71 && code <= 86) return t('weather.desc.snow');
        if (code >= 95 && code <= 99) return t('weather.desc.storm');
        return t('weather.desc.default');
    };

    const getDayName = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString(i18n.language, { weekday: 'short' });
    };

    useEffect(() => {
        const fetchWeather = async () => {
            if (!latitude || !longitude) return;

            try {
                // Using Open-Meteo Free API (No key required)
                const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`;
                const response = await axios.get(url);
                setWeather(response.data);
                setLoading(false);
            } catch (err) {
                console.error("Weather fetch error:", err);
                setError("Could not load weather");
                setLoading(false);
            }
        };

        fetchWeather();
    }, [latitude, longitude]);

    if (!latitude || !longitude) return null; // Don't show if no location

    if (loading) {
        return (
            <Card sx={{ mb: 3, bgcolor: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(10px)' }}>
                <CardContent>
                    <Grid container spacing={2}>
                        <Grid item xs={12}><Skeleton variant="text" width={100} /></Grid>
                        <Grid item xs={12}><Skeleton variant="rectangular" height={100} /></Grid>
                    </Grid>
                </CardContent>
            </Card>
        );
    }

    if (error) return null;

    return (
        <Card sx={{
            mb: 3,
            background: 'linear-gradient(135deg, #1e88e5 0%, #1565c0 100%)',
            color: 'white',
            borderRadius: 3,
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)'
        }}>
            <CardContent>
                <Grid container alignItems="center" spacing={2}>
                    {/* Current Weather */}
                    <Grid item xs={12} md={4} sx={{ textAlign: 'center', borderRight: { md: '1px solid rgba(255,255,255,0.2)' } }}>
                        <Typography variant="h6" fontWeight="bold">{t('weather.current')}</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', my: 1 }}>
                            {getWeatherIcon(weather.current_weather.weathercode)}
                            <Typography variant="h3" fontWeight="bold" sx={{ ml: 2 }}>
                                {Math.round(weather.current_weather.temperature)}°C
                            </Typography>
                        </Box>
                        <Chip
                            label={getWeatherDesc(weather.current_weather.weathercode)}
                            sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 'bold' }}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 1 }}>
                            <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center' }}>
                                <Air sx={{ fontSize: 14, mr: 0.5 }} /> {weather.current_weather.windspeed} km/h
                            </Typography>
                        </Box>
                    </Grid>

                    {/* 7 Day Forecast */}
                    <Grid item xs={12} md={8}>
                        <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1, opacity: 0.9 }}>
                            {t('weather.forecast')}
                        </Typography>
                        <Box sx={{ display: 'flex', overflowX: 'auto', gap: 2, pb: 1, '::-webkit-scrollbar': { display: 'none' } }}>
                            {weather.daily.time.slice(0, 7).map((day, index) => (
                                <Box
                                    key={day}
                                    sx={{
                                        minWidth: 70,
                                        textAlign: 'center',
                                        bgcolor: 'rgba(255,255,255,0.1)',
                                        p: 1,
                                        borderRadius: 2
                                    }}
                                >
                                    <Typography variant="caption" display="block" fontWeight="bold">
                                        {index === 0 ? t('weather.today') : getDayName(day)}
                                    </Typography>
                                    <Box sx={{ my: 0.5 }}>
                                        {getWeatherIcon(weather.daily.weathercode[index])}
                                    </Box>
                                    <Typography variant="body2" fontWeight="bold">
                                        {Math.round(weather.daily.temperature_2m_max[index])}°
                                    </Typography>
                                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                                        {Math.round(weather.daily.temperature_2m_min[index])}°
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
};

export default WeatherWidget;
