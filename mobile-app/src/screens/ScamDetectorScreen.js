import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, ScrollView } from 'react-native';
import axios from 'axios';
import { API_URL } from '../config/api';

const ScamDetectorScreen = () => {
    const [input, setInput] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const checkScam = async () => {
        if (!input) return;
        setLoading(true);
        try {
            // Simulated User ID for now
            const userId = 'user-123';
            const res = await axios.post(`${API_URL}/fraud/scam-check`, {
                content: input,
                is_url: input.includes('http') || input.includes('www'),
                merchant_id: input.length === 10 ? input : null,
                user_id: userId
            });
            setResult(res.data);
        } catch (error) {
            Alert.alert("Error", "Could not verify content.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>AI Scam Detector</Text>
            <Text style={styles.subtitle}>Paste a URL, Text Message, or Merchant ID to scan for fraud.</Text>

            <TextInput
                style={styles.input}
                placeholder="Paste content here..."
                multiline
                numberOfLines={4}
                value={input}
                onChangeText={setInput}
            />

            <TouchableOpacity
                style={[styles.button, loading && styles.disabled]}
                onPress={checkScam}
                disabled={loading}
            >
                <Text style={styles.btnText}>{loading ? 'Scanning...' : 'Scan Now'}</Text>
            </TouchableOpacity>

            {result && (
                <View style={[styles.resultBox, result.is_scam ? styles.danger : styles.safe]}>
                    <Text style={[styles.resultTitle, result.is_scam ? styles.textDanger : styles.textSafe]}>
                        {result.is_scam ? '⚠️ SCAM DETECTED' : '✅ SAFE'}
                    </Text>
                    <Text style={styles.score}>Risk Score: {(result.scam_probability_score * 100).toFixed(1)}%</Text>
                    <Text style={styles.reason}>{result.reason}</Text>

                    {result.is_scam && (
                        <View style={styles.actionBox}>
                            <Text style={styles.actionTitle}>Recommended Action:</Text>
                            <Text>{result.recommended_action}</Text>
                        </View>
                    )}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#f9f9f9' },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10, color: '#333' },
    subtitle: { fontSize: 14, color: '#666', marginBottom: 20 },
    input: { backgroundColor: '#fff', padding: 15, borderRadius: 10, borderWidth: 1, borderColor: '#ddd', height: 100, textAlignVertical: 'top' },
    button: { backgroundColor: '#2196F3', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 15 },
    disabled: { opacity: 0.7 },
    btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    resultBox: { marginTop: 30, padding: 20, borderRadius: 10, borderWidth: 1 },
    safe: { backgroundColor: '#e8f5e9', borderColor: '#4CAF50' },
    danger: { backgroundColor: '#ffebee', borderColor: '#F44336' },
    resultTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
    textSafe: { color: '#2E7D32' },
    textDanger: { color: '#C62828' },
    score: { fontWeight: 'bold', fontSize: 16, marginBottom: 5 },
    reason: { fontSize: 14, color: '#333' },
    actionBox: { marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.1)' },
    actionTitle: { fontWeight: 'bold', marginBottom: 5 }
});

export default ScamDetectorScreen;
