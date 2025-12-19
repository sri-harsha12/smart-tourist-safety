import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { API_URL } from '../config/api';

const LegitimacyScreen = () => {
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        verifyProfile();
    }, []);

    const verifyProfile = async () => {
        try {
            // Simulated profile check
            const res = await axios.post(`${API_URL}/security/verify-user`, {
                user_id: "current-user",
                history: []
            });
            setProfile(res.data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    if (loading) return (
        <View style={styles.center}>
            <ActivityIndicator size="large" color="#2196F3" />
            <Text style={{ marginTop: 10 }}>Verifying Identity...</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <View style={styles.avatarContainer}>
                    <Icon name="account-circle" size={100} color="#ccc" />
                    <View style={styles.badge}>
                        <Icon name="check-decagram" size={30} color="#2196F3" />
                    </View>
                </View>

                <Text style={styles.name}>John Doe</Text>
                <Text style={styles.id}>ID: TOURIST-8821</Text>

                <View style={styles.scoreContainer}>
                    <Text style={styles.scoreLabel}>TRUST SCORE</Text>
                    <Text style={styles.scoreValue}>{profile?.trust_score || 95}/100</Text>
                </View>

                <View style={styles.infoRow}>
                    <Icon name="shield-check" size={24} color="#4CAF50" />
                    <Text style={styles.infoText}>Identity Verified</Text>
                </View>
                <View style={styles.infoRow}>
                    <Icon name="earth" size={24} color="#4CAF50" />
                    <Text style={styles.infoText}>Visa Status: Valid</Text>
                </View>

            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20, justifyContent: 'center' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    card: { backgroundColor: '#fff', padding: 30, borderRadius: 20, alignItems: 'center', elevation: 5 },
    avatarContainer: { marginBottom: 20, position: 'relative' },
    badge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#fff', borderRadius: 15 },
    name: { fontSize: 24, fontWeight: 'bold', color: '#333' },
    id: { color: '#888', marginBottom: 20 },
    scoreContainer: { backgroundColor: '#e3f2fd', padding: 15, borderRadius: 10, width: '100%', alignItems: 'center', marginBottom: 20 },
    scoreLabel: { color: '#1976D2', fontWeight: 'bold', fontSize: 12 },
    scoreValue: { color: '#1976D2', fontWeight: 'bold', fontSize: 32 },
    infoRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 5 },
    infoText: { marginLeft: 10, fontSize: 16, color: '#444' }
});

export default LegitimacyScreen;
