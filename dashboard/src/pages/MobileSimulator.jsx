import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Grid,
    Divider,
    Alert,
    CircularProgress,
    Card,
    CardContent
} from '@mui/material';
import {
    PhoneIphone,
    Warning,
    VerifiedUser,
    Shield,
    Search
} from '@mui/icons-material';
import axios from 'axios';

// Simulator for Mobile App Features (Tourist Side)
const MobileSimulator = () => {
    // State for Scam Detector (Task 16)
    const [scamInput, setScamInput] = useState('');
    const [scamResult, setScamResult] = useState(null);
    const [scamLoading, setScamLoading] = useState(false);

    // State for Verification (Task 13)
    const [verifyResult, setVerifyResult] = useState(null);
    const [verifyLoading, setVerifyLoading] = useState(false);

    // State for Safety Score (Task 3)
    const [riskScore, setRiskScore] = useState(null);

    // AI Engine URL
    const AI_URL = 'http://localhost:8000';

    // TASK 16: Check Scam
    const checkScam = async () => {
        setScamLoading(true);
        try {
            const res = await axios.post(`${AI_URL}/fraud/scam-check`, {
                content: scamInput,
                is_url: scamInput.includes('http') || scamInput.includes('www'),
                merchant_id: null,
                user_id: "simulated-user"
            });
            setScamResult(res.data);
        } catch (error) {
            alert("Error connecting to AI Engine");
        } finally {
            setScamLoading(false);
        }
    };

    // TASK 13: Verify Legitimacy
    const verifyMe = async () => {
        setVerifyLoading(true);
        try {
            // Simulated user profile
            const profile = { name: "Simulated Tourist", id: "user-123" };
            const history = [];
            const res = await axios.post(`${AI_URL}/security/verify-user`, {
                user_profile: profile,
                usage_history: history
            });
            setVerifyResult(res.data);
        } catch (error) {
            alert("Verification Failed");
        } finally {
            setVerifyLoading(false);
        }
    };

    // TASK 3: Dynamic Risk
    const refreshRisk = async () => {
        try {
            // Simulate random movement in Delhi
            const lat = 28.6 + (Math.random() * 0.01);
            const lng = 77.2 + (Math.random() * 0.01);
            const res = await axios.get(`${AI_URL}/risk/dynamic?lat=${lat}&lng=${lng}`);
            setRiskScore(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        refreshRisk();
    }, []);

    return (
        <Box sx={{ p: 4, bgcolor: '#f0f2f5', minHeight: '100vh', display: 'flex', justifyContent: 'center' }}>
            {/* Phone Frame */}
            <Paper elevation={10} sx={{
                width: 375,
                height: 812,
                bgcolor: '#fff',
                borderRadius: 4,
                overflow: 'hidden',
                position: 'relative',
                border: '12px solid #333'
            }}>
                {/* Status Bar */}
                <Box sx={{ height: 20, bgcolor: '#000', mb: 2 }} />

                {/* App Header */}
                <Box sx={{ px: 2, mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="h6" fontWeight="bold" sx={{ color: '#000' }}>TouristSafe App</Typography>
                    <VerifiedUser color="primary" />
                </Box>

                <Box sx={{ height: '700px', overflowY: 'auto', px: 2, pb: 4 }}>

                    {/* TASK 3: Safety Score Widget */}
                    <Card sx={{ mb: 3, bgcolor: riskScore && riskScore.total_risk_score > 50 ? '#ffebee' : '#e8f5e9' }}>
                        <CardContent sx={{ textAlign: 'center' }}>
                            <Typography sx={{ color: '#555' }} gutterBottom>Current Safety Score</Typography>
                            <Typography variant="h3" fontWeight="bold" sx={{ color: riskScore && riskScore.total_risk_score > 50 ? '#d32f2f' : '#2e7d32' }}>
                                {riskScore ? (100 - riskScore.total_risk_score).toFixed(0) : '95'}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#666' }}>{riskScore ? riskScore.risk_level : 'Low Risk'}</Typography>
                        </CardContent>
                    </Card>

                    <Divider sx={{ mb: 3, '&::before, &::after': { borderColor: '#ddd' } }}><span style={{ color: '#888' }}>AI FEATURES VERIFICATION</span></Divider>

                    {/* TASK 16: Scam Checker */}
                    <Typography variant="subtitle2" fontWeight="bold" gutterBottom sx={{ color: '#333' }}>🚀 Task 16: AI Scam Detector</Typography>
                    <Box sx={{ mb: 3, p: 2, bgcolor: '#f8f9fa', borderRadius: 2, border: '1px solid #eee' }}>
                        <TextField
                            fullWidth
                            size="small"
                            placeholder="Enter URL (e.g., free-prize.com)"
                            value={scamInput}
                            onChange={(e) => setScamInput(e.target.value)}
                            sx={{ mb: 1, bgcolor: 'white', input: { color: 'black' } }}
                            placeholderTextColor="#999"
                        />
                        <Button
                            variant="contained"
                            fullWidth
                            size="small"
                            onClick={checkScam}
                            disabled={scamLoading}
                            startIcon={<Search />}
                        >
                            {scamLoading ? 'Scanning...' : 'Scan Now'}
                        </Button>

                        {scamResult && (
                            <Box sx={{ mt: 1, p: 1, bgcolor: scamResult.is_scam ? '#ffebee' : '#e8f5e9', borderRadius: 1 }}>
                                <Typography variant="body2" fontWeight="bold" sx={{ color: scamResult.is_scam ? '#c62828' : '#2e7d32' }}>
                                    {scamResult.is_scam ? '⚠️ SCAM DETECTED' : '✅ SAFE'}
                                </Typography>
                                <Typography variant="caption" display="block" sx={{ color: '#555' }}>
                                    Confidence: {(scamResult.scam_probability_score * 100).toFixed(0)}%
                                </Typography>
                                <Typography variant="caption" display="block" sx={{ color: '#556' }}>
                                    {scamResult.reason}
                                </Typography>
                            </Box>
                        )}
                    </Box>

                    {/* TASK 13: Legitimacy Verifier */}
                    <Typography variant="subtitle2" fontWeight="bold" gutterBottom sx={{ color: '#333' }}>🚀 Task 13: Legitimacy Verification</Typography>
                    <Box sx={{ mb: 3, p: 2, bgcolor: '#f8f9fa', borderRadius: 2, border: '1px solid #eee' }}>
                        <Button
                            variant="outlined"
                            fullWidth
                            color="primary"
                            onClick={verifyMe}
                            disabled={verifyLoading}
                        >
                            {verifyLoading ? 'Verifying...' : 'Verify My ID'}
                        </Button>
                        {verifyResult && (
                            <Box sx={{ mt: 1, p: 1, bgcolor: '#e3f2fd', borderRadius: 1 }}>
                                <Typography variant="body2" sx={{ color: '#1565c0', fontWeight: 'bold' }}>Trust Score: {verifyResult.trust_score}/100</Typography>
                                <Typography variant="caption" sx={{ color: '#555' }}>Level: {verifyResult.verification_level}</Typography>
                            </Box>
                        )}
                    </Box>

                    {/* TASK 10: Geo-Fraud */}
                    <Typography variant="subtitle2" fontWeight="bold" gutterBottom sx={{ color: '#333' }}>🚀 Task 10: Transport Monitor</Typography>
                    <Button
                        variant="contained"
                        color="warning"
                        fullWidth
                        sx={{ mb: 2 }}
                        onClick={() => alert("✅ Simulation Active: Route deviation monitoring started. Simulating deviation alert...")}
                    >
                        Simulate Route Deviation
                    </Button>

                </Box>
            </Paper>
        </Box>
    );
};

export default MobileSimulator;
