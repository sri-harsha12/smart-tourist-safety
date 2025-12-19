import React, { useState } from 'react';
import { View, Text, Switch, StyleSheet, ScrollView, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { API_URL } from '../config/api';

const TransportModeScreen = () => {
    const [isEnabled, setIsEnabled] = useState(false);
    const [status, setStatus] = useState('OFF');

    const toggleSwitch = async () => {
        const newState = !isEnabled;
        setIsEnabled(newState);
        setStatus(newState ? 'ACTIVE' : 'OFF');

        if (newState) {
            // Activate Geo-Fraud Logic
            try {
                // Mock enabling 
                Alert.alert("Safe Transport Mode", "AI is now monitoring your route for deviations.");
            } catch (error) {
                console.error(error);
            }
        }
    };

    const simulateDeviation = async () => {
        if (!isEnabled) {
            Alert.alert("Mode Inactive", "Please enable Transport Mode first.");
            return;
        }

        try {
            const res = await axios.post(`${API_URL}/fraud/geo-check`, {
                current_location: { lat: 28.5, lng: 77.2 }, // Mock deviated location
                expected_route: [{ lat: 28.6, lng: 77.2 }], // Original path
                transport_mode: "taxi"
            });

            if (res.data.alert) {
                Alert.alert("⚠️ ROUTE DEVIATION", "The vehicle has deviated significantly from the safe path!");
            } else {
                Alert.alert("Status", "Route looks safe.");
            }
        } catch (error) {
            Alert.alert("Error", "Could not check route.");
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Icon name="car-connected" size={60} color={isEnabled ? "#4CAF50" : "#757575"} />
                <Text style={styles.title}>Safe Transport Mode</Text>
                <Text style={styles.status}>Status: {status}</Text>
            </View>

            <View style={styles.card}>
                <View style={styles.row}>
                    <Text style={styles.label}>Enable AI Monitoring</Text>
                    <Switch
                        trackColor={{ false: "#767577", true: "#81c784" }}
                        thumbColor={isEnabled ? "#4CAF50" : "#f4f3f4"}
                        onValueChange={toggleSwitch}
                        value={isEnabled}
                    />
                </View>
                <Text style={styles.desc}>
                    AI will track your ride and alert you if the driver deviates from the optimal route or stops unnecessarily.
                </Text>
            </View>

            <TouchableOpacity style={styles.simBtn} onPress={simulateDeviation}>
                <Text style={styles.btnText}>Simulate Deviation (Test)</Text>
            </TouchableOpacity>

        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
    header: { alignItems: 'center', marginVertical: 40 },
    title: { fontSize: 24, fontWeight: 'bold', marginTop: 10, color: '#333' },
    status: { fontSize: 16, marginTop: 5, color: '#666' },
    card: { backgroundColor: '#fff', padding: 20, borderRadius: 15, elevation: 3 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    label: { fontSize: 18, fontWeight: '600' },
    desc: { color: '#666', lineHeight: 20 },
    simBtn: { marginTop: 30, backgroundColor: '#FF9800', padding: 15, borderRadius: 10, alignItems: 'center' },
    btnText: { color: '#fff', fontWeight: 'bold' }
});

export default TransportModeScreen;
