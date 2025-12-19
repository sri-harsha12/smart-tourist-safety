import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Box, Typography, CircularProgress } from '@mui/material';
import L from 'leaflet';
import { touristService, alertService, locationService } from '../services/api';
import socket from '../services/socket';

// Icons
const touristIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const alertIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const LiveMap = () => {
    const mapContainerRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const markersRef = useRef({});
    const polylineRef = useRef(null);
    const [loading, setLoading] = useState(true);
    const location = useLocation();

    useEffect(() => {
        // Initialize Map
        if (mapContainerRef.current && !mapInstanceRef.current) {
            const map = L.map(mapContainerRef.current).setView([20.5937, 78.9629], 5);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors'
            }).addTo(map);

            mapInstanceRef.current = map;
        }

        // Check for URL parameters to focus on specific alert
        const params = new URLSearchParams(location.search);
        const lat = params.get('lat');
        const lng = params.get('lng');

        if (lat && lng && mapInstanceRef.current) {
            setTimeout(() => {
                mapInstanceRef.current.flyTo([lat, lng], 15, {
                    animate: true,
                    duration: 1.5
                });
            }, 1000); // Small delay to let markers load
        }

        // Fetch Initial Data
        fetchData();

        // Socket Listeners
        socket.on('location_update', handleLocationUpdate);
        socket.on('new_alert', handleNewAlert);

        // Custom Event Listener for Popup Button
        const pathHandler = (e) => showPath(e.detail);
        window.addEventListener('showPath', pathHandler);

        // Cleanup
        return () => {
            socket.off('location_update', handleLocationUpdate);
            socket.off('new_alert', handleNewAlert);
            window.removeEventListener('showPath', pathHandler);

            // Do NOT remove map instance here to verify re-mounting behavior, or handle strictly
            // if (mapInstanceRef.current) {
            //     mapInstanceRef.current.remove();
            //     mapInstanceRef.current = null;
            // }
        };
    }, [location]); // Re-run if location (query params) changes

    const fetchData = async () => {
        try {
            const [touristsRes, alertsRes] = await Promise.all([
                touristService.getAll(),
                alertService.getAll()
            ]);

            const tourists = touristsRes.data?.data?.tourists || [];
            const alerts = alertsRes.data?.data?.alerts || [];

            initializeMarkers(tourists, alerts);
        } catch (error) {
            console.error('Error fetching map data:', error);
        } finally {
            setLoading(false);
        }
    };

    const initializeMarkers = (tourists, alerts) => {
        const map = mapInstanceRef.current;
        if (!map) return;

        // Clear existing markers
        Object.values(markersRef.current).forEach(marker => marker.remove());
        markersRef.current = {};

        // Add Tourists
        tourists.forEach(tourist => {
            const markerId = `tourist_${tourist.id}`;
            // Use random location initially if we don't have one
            // In a real app, you'd fetch /locations/heatmap to get latest locations
            const lat = 20.5937 + (Math.random() - 0.5) * 10;
            const lng = 78.9629 + (Math.random() - 0.5) * 10;

            createTouristMarker(markerId, tourist, lat, lng);
        });

        // Add Alerts
        alerts.forEach(alert => {
            if (!alert.location) return;
            const markerId = `alert_${alert.id}`;
            let lat, lng;
            try {
                const loc = typeof alert.location === 'string' ? JSON.parse(alert.location) : alert.location;
                lat = loc.latitude;
                lng = loc.longitude;
            } catch (e) { return; }

            if (lat && lng) {
                createAlertMarker(markerId, alert, lat, lng);
            }
        });
    };

    const createTouristMarker = (id, tourist, lat, lng) => {
        const map = mapInstanceRef.current;
        if (!map) return;

        const marker = L.marker([lat, lng], { icon: touristIcon })
            .bindPopup(`
                <b>${tourist.name}</b><br>
                ${tourist.nationality}<br>
                <button onclick="window.dispatchEvent(new CustomEvent('showPath', { detail: '${tourist.id}' }))">
                    Show Path
                </button>
            `)
            .addTo(map);

        markersRef.current[id] = marker;
    };

    const createAlertMarker = (id, alert, lat, lng) => {
        const map = mapInstanceRef.current;
        if (!map) return;

        const marker = L.marker([lat, lng], { icon: alertIcon })
            .bindPopup(`<b>${alert.type}</b><br>${alert.description}`)
            .addTo(map);

        markersRef.current[id] = marker;
    };

    const handleLocationUpdate = (data) => {
        console.log('Location update received:', data);
        const { touristId, location } = data;
        const markerId = `tourist_${touristId}`;
        const marker = markersRef.current[markerId];

        if (marker) {
            // Move existing marker
            marker.setLatLng([location.latitude, location.longitude]);
        } else {
            // New marker (fetch tourist details first ideally)
            // For now we might skip or generic marker
            console.log('Received update for unknown marker:', markerId);
        }

        // If this tourist's path is being tracked, update the polyline
        // (This would require keeping track of currently selected tourist)
    };

    const handleNewAlert = (alert) => {
        // Add new alert marker
        // (Implementation logic similar to createAlertMarker)
    };

    const showPath = async (touristId) => {
        try {
            const res = await locationService.getHistory(touristId);
            const locations = res.data.data.locations;

            if (polylineRef.current) {
                polylineRef.current.remove();
            }

            if (locations.length > 0) {
                const latlngs = locations.map(loc => [loc.latitude, loc.longitude]);
                polylineRef.current = L.polyline(latlngs, { color: 'blue' }).addTo(mapInstanceRef.current);
                mapInstanceRef.current.fitBounds(polylineRef.current.getBounds());
            }
        } catch (error) {
            console.error('Error fetching history:', error);
        }
    };

    return (
        <Box sx={{ p: 3, height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h4" fontWeight="bold" sx={{ mb: 2 }}>Live Safety Map</Typography>

            <Box sx={{ flexGrow: 1, position: 'relative', borderRadius: 2, overflow: 'hidden', border: '1px solid #333' }}>
                <div ref={mapContainerRef} style={{ height: '100%', width: '100%' }} />
            </Box>
        </Box>
    );
};

export default LiveMap;
