import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

/**
 * Custom hook for geofencing alerts
 * Monitors location and alerts when entering high-risk zones
 */
const useGeofencing = (touristId, location) => {
    const [isInDangerZone, setIsInDangerZone] = useState(false);
    const [currentZone, setCurrentZone] = useState(null);
    const [alert, setAlert] = useState(null);
    const lastCheckRef = useRef(null);
    const alertShownRef = useRef(new Set());

    useEffect(() => {
        if (!touristId || !location) return;

        const checkGeofence = async () => {
            try {
                // Avoid duplicate checks within 10 seconds
                const now = Date.now();
                if (lastCheckRef.current && now - lastCheckRef.current < 10000) {
                    return;
                }
                lastCheckRef.current = now;

                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

                // Check if current location is in a high-risk zone
                const response = await axios.post(`${API_URL}/geofence/check`, {
                    tourist_id: touristId,
                    location: {
                        latitude: location.latitude,
                        longitude: location.longitude
                    }
                });

                if (response.data.success) {
                    const { in_danger_zone, zone, distance_to_zone } = response.data.data;

                    if (in_danger_zone && zone) {
                        // Create unique key for this zone alert
                        const alertKey = `${zone.name}-${zone.type}`;

                        // Only show alert if not shown recently
                        if (!alertShownRef.current.has(alertKey)) {
                            setIsInDangerZone(true);
                            setCurrentZone(zone);
                            setAlert({
                                type: 'danger',
                                title: '⚠️ High-Risk Zone Alert!',
                                message: `You are entering ${zone.name}. ${zone.warning_message || 'Please exercise caution.'}`,
                                zone: zone
                            });

                            // Mark as shown
                            alertShownRef.current.add(alertKey);

                            // Vibrate if available
                            if (navigator.vibrate) {
                                navigator.vibrate([200, 100, 200, 100, 200]);
                            }

                            // Play alert sound (optional)
                            playAlertSound();

                            // Clear after 30 seconds
                            setTimeout(() => {
                                alertShownRef.current.delete(alertKey);
                            }, 30000);
                        }
                    } else if (distance_to_zone && distance_to_zone < 1) {
                        // Warning when approaching (within 1km)
                        const alertKey = `warning-${zone?.name}`;

                        if (!alertShownRef.current.has(alertKey)) {
                            setAlert({
                                type: 'warning',
                                title: '⚡ Approaching Risk Zone',
                                message: `You are ${distance_to_zone.toFixed(2)}km from ${zone?.name}. Consider alternative routes.`,
                                zone: zone
                            });

                            alertShownRef.current.add(alertKey);
                            setTimeout(() => {
                                alertShownRef.current.delete(alertKey);
                            }, 30000);
                        }
                    } else {
                        setIsInDangerZone(false);
                        setCurrentZone(null);
                    }
                }
            } catch (error) {
                console.error('Geofence check error:', error);
            }
        };

        // Check immediately
        checkGeofence();

        // Check every 15 seconds
        const interval = setInterval(checkGeofence, 15000);

        return () => clearInterval(interval);
    }, [touristId, location]);

    const dismissAlert = () => {
        setAlert(null);
    };

    const playAlertSound = () => {
        try {
            // Create a simple beep sound
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 800;
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
            console.error('Audio error:', error);
        }
    };

    return {
        isInDangerZone,
        currentZone,
        alert,
        dismissAlert
    };
};

export default useGeofencing;
