import React, { useEffect, useState } from 'react';
import axios from 'axios';

const LocationTracker = ({ touristId }) => {
    const [lastPosition, setLastPosition] = useState(null);

    useEffect(() => {
        if (!touristId) return;

        console.log('Starting location tracker for tourist:', touristId);

        const sendLocationUpdate = async (position) => {
            try {
                const { latitude, longitude, accuracy, altitude, speed, heading } = position.coords;

                const locationData = {
                    touristId,
                    latitude,
                    longitude,
                    accuracy,
                    altitude,
                    speed,
                    heading,
                    address: "Unknown Location"
                };

                console.log('Sending location update:', locationData);

                // Get token from localStorage
                const token = localStorage.getItem('token');

                if (!token) {
                    console.warn('No authentication token found. Location update skipped.');
                    return;
                }

                // Use the configured API URL
                await axios.post('http://localhost:5000/api/locations', locationData, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                console.log('✅ Location update sent successfully');
                setLastPosition(position);
            } catch (error) {
                console.error('❌ Error sending location update:', error.response?.data || error.message);

                // If unauthorized, token might be invalid
                if (error.response?.status === 401) {
                    console.error('Token is invalid or expired. Please re-register.');
                }
            }
        };

        const handleError = (error) => {
            // Don't log timeout errors as they're common
            if (error.code !== error.TIMEOUT) {
                console.error('Location tracking error:', error.message);
            }
        };

        const options = {
            enableHighAccuracy: false, // Changed to false for faster response
            timeout: 10000, // Increased timeout to 10 seconds
            maximumAge: 30000 // Allow cached position up to 30 seconds old
        };

        // Watch position
        const watchId = navigator.geolocation.watchPosition(
            sendLocationUpdate,
            handleError,
            options
        );

        // Also set an interval to send "heartbeat" location every 30 seconds
        const intervalId = setInterval(() => {
            navigator.geolocation.getCurrentPosition(
                sendLocationUpdate,
                handleError,
                options
            );
        }, 30000);

        return () => {
            console.log('Stopping location tracker');
            navigator.geolocation.clearWatch(watchId);
            clearInterval(intervalId);
        };
    }, [touristId]);

    return null;
};

export default LocationTracker;
