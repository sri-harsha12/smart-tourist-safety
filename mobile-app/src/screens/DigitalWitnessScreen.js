import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { API_URL } from '../config/api';

const DigitalWitnessScreen = () => {
    const [isRecording, setIsRecording] = useState(false);
    const [timer, setTimer] = useState(0);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        let interval;
        if (isRecording) {
            interval = setInterval(() => {
                setTimer((prev) => prev + 1);
            }, 1000);
        } else {
            setTimer(0);
        }
        return () => clearInterval(interval);
    }, [isRecording]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const toggleRecording = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    const startRecording = () => {
        setIsRecording(true);
        // In a real app, RNCamera or similar would start here
    };

    const stopRecording = async () => {
        setIsRecording(false);
        Alert.alert(
            "Recording Stopped",
            "Do you want to upload this evidence securely to the Blockchain?",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Upload via ID Witness", onPress: uploadEvidence }
            ]
        );
    };

    const uploadEvidence = async () => {
        setUploading(true);
        try {
            // Simulate file upload
            const response = await axios.post(`${API_URL}/evidence/secure`, {
                file_hash: "QmHash" + Date.now(), // Mock IPFS hash
                metadata: {
                    timestamp: new Date().toISOString(),
                    location: { lat: 28.6139, lng: 77.2090 }, // Mock location
                    type: "VIDEO"
                }
            });

            Alert.alert("Success", "Evidence secured on Blockchain.\nID: " + response.data.evidence_id);
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to upload evidence.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Smart Digital Witness</Text>
                <Text style={styles.subtitle}>
                    Record and stream evidence securely. Content is hashed and stored on IPFS/Blockchain.
                </Text>
            </View>

            <View style={styles.cameraPreview}>
                <Icon name="camera-iris" size={80} color="#555" />
                <Text style={{ marginTop: 10, color: '#666' }}>Camera Preview</Text>
                {isRecording && (
                    <View style={styles.recordingIndicator}>
                        <View style={styles.dot} />
                        <Text style={styles.timer}>{formatTime(timer)}</Text>
                    </View>
                )}
            </View>

            <View style={styles.controls}>
                {uploading ? (
                    <ActivityIndicator size="large" color="#d32f2f" />
                ) : (
                    <TouchableOpacity
                        style={[styles.recordButton, isRecording && styles.recordingBtn]}
                        onPress={toggleRecording}
                    >
                        <View style={[styles.innerBtn, isRecording && styles.squareBtn]} />
                    </TouchableOpacity>
                )}
                <Text style={styles.hint}>
                    {isRecording ? "Tap to Stop & Secure" : "Tap to Start Recording"}
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', padding: 20 },
    header: { marginTop: 20, marginBottom: 40 },
    title: { fontSize: 28, color: '#fff', fontWeight: 'bold' },
    subtitle: { color: '#aaa', marginTop: 10, fontSize: 14 },
    cameraPreview: {
        flex: 1,
        backgroundColor: '#1e1e1e',
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 40,
        borderWidth: 1,
        borderColor: '#333'
    },
    recordingIndicator: {
        position: 'absolute',
        top: 20,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
        padding: 8,
        borderRadius: 20
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#f44336',
        marginRight: 8
    },
    timer: { color: '#fff', fontWeight: 'bold' },
    controls: { alignItems: 'center', marginBottom: 20 },
    recordButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 6,
        borderColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10
    },
    recordingBtn: { borderColor: '#f44336' },
    innerBtn: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#f44336'
    },
    squareBtn: {
        width: 40,
        height: 40,
        borderRadius: 6
    },
    hint: { color: '#888' }
});

export default DigitalWitnessScreen;
