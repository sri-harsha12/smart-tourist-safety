const express = require('express');
const router = express.Router();

/**
 * @route   GET /api/emergency/nearby
 * @desc    Get nearby emergency services (hospitals, police stations)
 * @access  Public
 */
router.get('/nearby', async (req, res) => {
    try {
        const { latitude, longitude, type, radius = 5 } = req.query;

        if (!latitude || !longitude) {
            return res.status(400).json({
                success: false,
                message: 'Latitude and longitude are required'
            });
        }

        // Mock data - In production, integrate with Google Places API or similar
        const emergencyServices = {
            hospitals: [
                {
                    id: 1,
                    name: "AIIMS Delhi",
                    address: "Ansari Nagar, New Delhi, Delhi 110029",
                    phone: "011-26588500",
                    emergency_phone: "011-26588700",
                    lat: 28.5672,
                    lon: 77.2100,
                    type: "Government Hospital",
                    rating: 4.5,
                    open_24_7: true
                },
                {
                    id: 2,
                    name: "Safdarjung Hospital",
                    address: "Ring Road, Ansari Nagar East, New Delhi, Delhi 110029",
                    phone: "011-26165060",
                    emergency_phone: "011-26730059",
                    lat: 28.5677,
                    lon: 77.2063,
                    type: "Government Hospital",
                    rating: 4.2,
                    open_24_7: true
                },
                {
                    id: 3,
                    name: "Max Super Speciality Hospital",
                    address: "1, Press Enclave Road, Saket, New Delhi, Delhi 110017",
                    phone: "011-26515050",
                    emergency_phone: "011-26515050",
                    lat: 28.5244,
                    lon: 77.2066,
                    type: "Private Hospital",
                    rating: 4.7,
                    open_24_7: true
                },
                {
                    id: 4,
                    name: "Apollo Hospital",
                    address: "Sarita Vihar, New Delhi, Delhi 110076",
                    phone: "011-26825858",
                    emergency_phone: "011-26825801",
                    lat: 28.5355,
                    lon: 77.2897,
                    type: "Private Hospital",
                    rating: 4.6,
                    open_24_7: true
                }
            ],
            police: [
                {
                    id: 1,
                    name: "Connaught Place Police Station",
                    address: "Parliament Street, Connaught Place, New Delhi, Delhi 110001",
                    phone: "011-23741156",
                    emergency_phone: "100",
                    lat: 28.6289,
                    lon: 77.2065,
                    type: "Police Station",
                    jurisdiction: "Central District"
                },
                {
                    id: 2,
                    name: "Chanakyapuri Police Station",
                    address: "Chanakyapuri, New Delhi, Delhi 110021",
                    phone: "011-26110244",
                    emergency_phone: "100",
                    lat: 28.5986,
                    lon: 77.1836,
                    type: "Police Station",
                    jurisdiction: "New Delhi District"
                },
                {
                    id: 3,
                    name: "Hauz Khas Police Station",
                    address: "Hauz Khas, New Delhi, Delhi 110016",
                    phone: "011-26566577",
                    emergency_phone: "100",
                    lat: 28.5494,
                    lon: 77.2001,
                    type: "Police Station",
                    jurisdiction: "South District"
                },
                {
                    id: 4,
                    name: "Saket Police Station",
                    address: "Saket, New Delhi, Delhi 110017",
                    phone: "011-26522323",
                    emergency_phone: "100",
                    lat: 28.5245,
                    lon: 77.2066,
                    type: "Police Station",
                    jurisdiction: "South District"
                }
            ]
        };

        // Calculate distances and filter by type
        const userLat = parseFloat(latitude);
        const userLon = parseFloat(longitude);
        const maxRadius = parseFloat(radius);

        const calculateDistance = (lat1, lon1, lat2, lon2) => {
            const R = 6371; // Earth's radius in km
            const dLat = (lat2 - lat1) * Math.PI / 180;
            const dLon = (lon2 - lon1) * Math.PI / 180;
            const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            return R * c;
        };

        let results = [];

        if (!type || type === 'hospital' || type === 'all') {
            const hospitals = emergencyServices.hospitals.map(h => ({
                ...h,
                distance: calculateDistance(userLat, userLon, h.lat, h.lon),
                category: 'hospital'
            }));
            results = [...results, ...hospitals];
        }

        if (!type || type === 'police' || type === 'all') {
            const police = emergencyServices.police.map(p => ({
                ...p,
                distance: calculateDistance(userLat, userLon, p.lat, p.lon),
                category: 'police'
            }));
            results = [...results, ...police];
        }

        // Filter by radius and sort by distance
        results = results
            .filter(service => service.distance <= maxRadius)
            .sort((a, b) => a.distance - b.distance)
            .map(service => ({
                ...service,
                distance: `${service.distance.toFixed(2)} km`
            }));

        res.json({
            success: true,
            data: {
                location: { latitude: userLat, longitude: userLon },
                radius: `${maxRadius} km`,
                count: results.length,
                services: results
            }
        });
    } catch (error) {
        console.error('Error fetching emergency services:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching emergency services',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/emergency/numbers
 * @desc    Get emergency contact numbers
 * @access  Public
 */
router.get('/numbers', async (req, res) => {
    try {
        const emergencyNumbers = {
            india: {
                police: "100",
                ambulance: "102",
                fire: "101",
                women_helpline: "1091",
                child_helpline: "1098",
                disaster_management: "108",
                tourist_helpline: "1363",
                senior_citizen_helpline: "14567"
            },
            international: {
                police: "112",
                ambulance: "112"
            }
        };

        res.json({
            success: true,
            data: emergencyNumbers
        });
    } catch (error) {
        console.error('Error fetching emergency numbers:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching emergency numbers',
            error: error.message
        });
    }
});

module.exports = router;
