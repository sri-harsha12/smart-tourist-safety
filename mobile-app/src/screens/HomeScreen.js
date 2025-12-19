import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    Vibration,
    Animated
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Geolocation from 'react-native-geolocation-service';
import axios from 'axios';
import { API_URL } from '../config/api';

const HomeScreen = ({ route }) => {
    const navigation = useNavigation();
    const { touristId } = route.params;

    const [safetyScore, setSafetyScore] = useState(null);
    const [loading, setLoading] = useState(true);
    const [location, setLocation] = useState(null);
    const [panicPressed, setPanicPressed] = useState(false);

    // Animated value for panic button
    const pulseAnim = useState(new Animated.Value(1))[0];

    useEffect(() => {
        fetchSafetyScore();
        startLocationTracking();

        // Pulse animation for panic button
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.1,
                    duration: 1000,
                    useNativeDriver: true
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true
                })
            ])
        ).start();

        return () => {
            // Cleanup
        };
    }, []);

    const fetchSafetyScore = async () => {
        try {
            const response = await axios.get(
                `${API_URL}/tourists/${touristId}/safety-score`
            );
            setSafetyScore(response.data.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching safety score:', error);
            setLoading(false);
        }
    };

    const startLocationTracking = () => {
        Geolocation.watchPosition(
            (position) => {
                const { latitude, longitude, accuracy, altitude, speed, heading } = position.coords;
                const newLocation = {
                    latitude,
                    longitude,
                    accuracy,
                    altitude,
                    speed,
                    heading,
                    timestamp: new Date(position.timestamp).toISOString()
                };

                setLocation(newLocation);
                updateLocation(newLocation);
            },
            (error) => {
                console.error('Location error:', error);
            },
            {
                enableHighAccuracy: true,
                distanceFilter: 10, // Update every 10 meters
                interval: 30000, // 30 seconds
                fastestInterval: 10000 // 10 seconds
            }
        );
    };

    const updateLocation = async (loc) => {
        try {
            await axios.post(`${API_URL}/locations`, {
                touristId,
                ...loc
            });
        } catch (error) {
            console.error('Error updating location:', error);
        }
    };

    const handlePanicButton = () => {
        Alert.alert(
            'Emergency Alert',
            'Are you in danger? This will alert authorities and your emergency contacts.',
            [
                {
                    text: 'Cancel',
                    style: 'cancel'
                },
                {
                    text: 'YES, SEND ALERT',
                    style: 'destructive',
                    onPress: sendPanicAlert
                }
            ]
        );
    };

    const sendPanicAlert = async () => {
        try {
            setPanicPressed(true);
            Vibration.vibrate([0, 500, 200, 500]); // Vibration pattern

            const currentLocation = location || await getCurrentLocation();

            const response = await axios.post(`${API_URL}/alerts`, {
                touristId,
                type: 'PANIC_BUTTON',
                severity: 'CRITICAL',
                description: 'Tourist activated panic button - immediate assistance required',
                location: currentLocation,
                riskFactors: ['PANIC_BUTTON_ACTIVATED']
            });

            Alert.alert(
                'Alert Sent',
                'Emergency services and your contacts have been notified. Help is on the way. Stay calm and stay where you are if safe.',
                [{ text: 'OK' }]
            );

            // Navigate to emergency screen
            navigation.navigate('Emergency', { alertId: response.data.data.id });
        } catch (error) {
            console.error('Error sending panic alert:', error);
            Alert.alert('Error', 'Failed to send alert. Please call emergency services directly.');
            setPanicPressed(false);
        }
    };

    const getCurrentLocation = () => {
        return new Promise((resolve, reject) => {
            Geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    });
                },
                (error) => reject(error),
                { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
            );
        });
    };

    const getScoreColor = (score) => {
        if (score >= 80) return '#4CAF50'; // Green
        if (score >= 60) return '#FFC107'; // Yellow
        if (score >= 40) return '#FF9800'; // Orange
        return '#F44336'; // Red
    };

    const getScoreIcon = (level) => {
        switch (level) {
            case 'SAFE': return 'shield-check';
            case 'MODERATE': return 'shield-alert';
            case 'CAUTION': return 'shield-half-full';
            case 'HIGH_RISK': return 'shield-off';
            default: return 'shield';
        }
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <Text>Loading...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Tourist Safety</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
                    <Icon name="account-circle" size={32} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Safety Score Card */}
            <View style={styles.scoreCard}>
                <Icon
                    name={getScoreIcon(safetyScore?.level)}
                    size={64}
                    color={getScoreColor(safetyScore?.score || 100)}
                />
                <Text style={styles.scoreValue}>{safetyScore?.score || 100}</Text>
                <Text style={styles.scoreLabel}>Safety Score</Text>
                <View style={[
                    styles.levelBadge,
                    { backgroundColor: getScoreColor(safetyScore?.score || 100) }
                ]}>
                    <Text style={styles.levelText}>{safetyScore?.level || 'SAFE'}</Text>
                </View>

                {safetyScore?.recommendations && safetyScore.recommendations.length > 0 && (
                    <View style={styles.recommendations}>
                        <Text style={styles.recommendationsTitle}>Recommendations:</Text>
                        {safetyScore.recommendations.map((rec, index) => (
                            <Text key={index} style={styles.recommendationText}>• {rec}</Text>
                        ))}
                    </View>
                )}
            </View>

            {/* Quick Actions Grid */}
            <View style={styles.quickActionsGrid}>
                {/* Row 1 */}
                <View style={styles.actionRow}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => navigation.navigate('Map')}
                    >
                        <Icon name="map-marker" size={28} color="#2196F3" />
                        <Text style={styles.actionText}>Map</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => navigation.navigate('ScamDetector')}
                    >
                        <Icon name="shield-search" size={28} color="#FF9800" />
                        <Text style={styles.actionText}>Check Scam</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => navigation.navigate('Alerts')}
                    >
                        <Icon name="bell-ring" size={28} color="#F44336" />
                        <Text style={styles.actionText}>Alerts</Text>
                    </TouchableOpacity>
                </View>

                {/* Row 2 */}
                <View style={[styles.actionRow, { marginTop: 15 }]}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => navigation.navigate('TransportMode')}
                    >
                        <Icon name="car-connected" size={28} color="#607D8B" />
                        <Text style={styles.actionText}>Safety Mode</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => navigation.navigate('DigitalWitness')}
                    >
                        <Icon name="camera-iris" size={28} color="#9C27B0" />
                        <Text style={styles.actionText}>Evidence</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => navigation.navigate('Legitimacy')}
                    >
                        <Icon name="badge-account-horizontal" size={28} color="#4CAF50" />
                        <Text style={styles.actionText}>Profile</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Panic Button */}
            <View style={styles.panicContainer}>
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                    <TouchableOpacity
                        style={[
                            styles.panicButton,
                            panicPressed && styles.panicButtonPressed
                        ]}
                        onPress={handlePanicButton}
                        disabled={panicPressed}
                        activeOpacity={0.8}
                    >
                        <Icon name="alert-octagon" size={48} color="#fff" />
                        <Text style={styles.panicText}>
                            {panicPressed ? 'ALERT SENT' : 'EMERGENCY'}
                        </Text>
                        <Text style={styles.panicSubtext}>
                            {panicPressed ? 'Help is coming' : 'Press for help'}
                        </Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>

            {/* Location Status */}
            {location && (
                <View style={styles.locationStatus}>
                    <Icon name="crosshairs-gps" size={16} color="#4CAF50" />
                    <Text style={styles.locationText}>
                        Location tracking active • Accuracy: {location.accuracy?.toFixed(0)}m
                    </Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5'
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#2196F3',
        padding: 20,
        paddingTop: 40
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff'
    },
    scoreCard: {
        backgroundColor: '#fff',
        margin: 20,
        padding: 30,
        borderRadius: 15,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5
    },
    scoreValue: {
        fontSize: 48,
        fontWeight: 'bold',
        marginTop: 10,
        color: '#333'
    },
    scoreLabel: {
        fontSize: 16,
        color: '#666',
        marginTop: 5
    },
    levelBadge: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
        marginTop: 15
    },
    levelText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14
    },
    recommendations: {
        marginTop: 20,
        width: '100%'
    },
    recommendationsTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8
    },
    recommendationText: {
        fontSize: 12,
        color: '#666',
        marginBottom: 4
    },
    quickActionsGrid: {
        paddingHorizontal: 20,
        marginBottom: 30
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    actionButton: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
        flex: 1,
        marginHorizontal: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3
    },
    actionText: {
        marginTop: 8,
        fontSize: 12,
        color: '#333',
        fontWeight: '600'
    },
    panicContainer: {
        alignItems: 'center',
        marginVertical: 20
    },
    panicButton: {
        backgroundColor: '#F44336',
        width: 180,
        height: 180,
        borderRadius: 90,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#F44336',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8
    },
    panicButtonPressed: {
        backgroundColor: '#C62828'
    },
    panicText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 10
    },
    panicSubtext: {
        color: '#fff',
        fontSize: 12,
        marginTop: 5
    },
    locationStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10
    },
    locationText: {
        fontSize: 12,
        color: '#666',
        marginLeft: 5
    }
});

export default HomeScreen;
