import React, { useState } from 'react';
import { Box, Container, Typography, TextField, Button, Alert, Card, CardContent, CircularProgress } from '@mui/material';
import { Search as SearchIcon, Warning, CheckCircle } from '@mui/icons-material';
import axios from 'axios';

const ScamDetectorPage = () => {
    const [input, setInput] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const checkScam = async () => {
        if (!input) return;
        setLoading(true);
        setResult(null);
        try {
            const API_URL = import.meta.env.VITE_AI_ENGINE_URL || 'http://localhost:8000';
            const res = await axios.post(`${API_URL}/fraud/scam-check`, {
                text: input,
                url: input.includes('.') ? input : "",
                merchantId: ""
            });
            setResult(res.data);
        } catch (error) {
            console.error(error);
            alert("Analysis failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
                🕵️‍♀️ AI Scam Detector
            </Typography>
            <Typography paragraph color="text.secondary">
                Paste a suspicious message, URL, or offer below. Our AI will analyze it for fraud patterns.
            </Typography>

            <Card sx={{ mb: 4, p: 2 }}>
                <TextField
                    fullWidth
                    label="Paste text or URL here..."
                    multiline
                    rows={3}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    sx={{ mb: 2 }}
                />
                <Button
                    variant="contained"
                    fullWidth
                    size="large"
                    onClick={checkScam}
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SearchIcon />}
                >
                    {loading ? 'Analyzing...' : 'Scan for Scam'}
                </Button>
            </Card>

            {result && (
                <Alert
                    severity={result.is_scam ? 'error' : 'success'}
                    icon={result.is_scam ? <Warning fontSize="inherit" /> : <CheckCircle fontSize="inherit" />}
                    sx={{ mb: 2 }}
                >
                    <Typography variant="h6" fontWeight="bold">
                        {result.is_scam ? '⚠️ POTENTIAL SCAM DETECTED' : '✅ LIKELY SAFE'}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1, whiteSpace: 'pre-line' }}>
                        {Array.isArray(result.warnings) ? result.warnings.join('\n• ') : result.warnings}
                    </Typography>
                    <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                        Confidence Score: {(result.scam_probability_score * 100).toFixed(1)}%
                    </Typography>
                </Alert>
            )}
        </Container>
    );
};

export default ScamDetectorPage;
