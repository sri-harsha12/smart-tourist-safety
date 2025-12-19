import React, { useState } from 'react';
import { Box, Container, Typography, Button, Alert, Card, CardContent } from '@mui/material';
import { VerifiedUser, CheckCircle, Security } from '@mui/icons-material';
import axios from 'axios';

const VerificationPage = () => {
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(false);

    const verifyIdentity = async () => {
        setLoading(true);
        try {
            const API_URL = import.meta.env.VITE_AI_ENGINE_URL || 'http://localhost:8000';
            // Simulating user ID context
            const res = await axios.post(`${API_URL}/security/verify-user`, {
                user_id: "current-user-123",
                history: []
            });
            setStatus(res.data);
        } catch (error) {
            alert("Verification service unavailable.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="sm" sx={{ py: 4, textAlign: 'center' }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
                🆔 Legitimacy Verification
            </Typography>
            <Typography paragraph color="text.secondary">
                Verify your profile to gain access to exclusive safe zones and trusted services.
            </Typography>

            <Card sx={{ mb: 4, p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <VerifiedUser sx={{ fontSize: 80, color: status ? 'success.main' : 'grey.400', mb: 2 }} />

                {status ? (
                    <Box>
                        <Typography variant="h3" color="primary" fontWeight="bold">
                            {status.trust_score}/100
                        </Typography>
                        <Typography variant="overline" display="block" color="text.secondary" gutterBottom>
                            TRUST SCORE
                        </Typography>
                        <Alert severity="success" sx={{ mt: 2 }}>
                            <Typography variant="body1">
                                <strong>Level: {status.verification_level}</strong>
                            </Typography>
                            Identity Verified & Background Checked
                        </Alert>
                    </Box>
                ) : (
                    <Button
                        variant="contained"
                        size="large"
                        onClick={verifyIdentity}
                        disabled={loading}
                        startIcon={<Security />}
                    >
                        {loading ? 'Verifying...' : 'Verify My Identity'}
                    </Button>
                )}
            </Card>
        </Container>
    );
};

export default VerificationPage;
