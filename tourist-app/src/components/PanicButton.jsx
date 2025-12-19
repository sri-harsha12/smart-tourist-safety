import React, { useState, forwardRef, useImperativeHandle } from 'react';
import { Box, Button, Dialog, DialogTitle, DialogContent, DialogActions, Typography, CircularProgress } from '@mui/material';
import { Warning as WarningIcon } from '@mui/icons-material';

import { useTranslation } from 'react-i18next';

const PanicButton = forwardRef(({ touristId, onAlertSent }, ref) => {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [sending, setSending] = useState(false);
    const [countdown, setCountdown] = useState(null);
    const mediaRecorderRef = React.useRef(null);
    const audioChunksRef = React.useRef([]);
    const alertIdRef = React.useRef(null);

    const handlePanicPress = () => {
        setOpen(true);
        startRecording(); // Start recording immediately

        // Start 3-second countdown
        setCountdown(3);
        const interval = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(interval);
                    sendSOS();
                    return null;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mr = new MediaRecorder(stream);
            mediaRecorderRef.current = mr;
            audioChunksRef.current = [];

            mr.ondataavailable = e => {
                if (e.data.size > 0) audioChunksRef.current.push(e.data);
            };

            mr.onstop = async () => {
                // Upload logic
                const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const reader = new FileReader();
                reader.onloadend = async () => {
                    const base64data = reader.result;
                    if (alertIdRef.current) {
                        try {
                            await fetch(`http://localhost:5000/api/alerts/${alertIdRef.current}/audio`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ audioData: base64data })
                            });
                            console.log("Audio evidence uploaded");
                        } catch (e) {
                            console.error("Audio upload failed", e);
                        }
                    }
                };
                reader.readAsDataURL(blob);

                // Stop tracks
                stream.getTracks().forEach(track => track.stop());
            };

            mr.start();
        } catch (e) {
            console.error("Microphone access denied or error", e);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
    };

    useImperativeHandle(ref, () => ({
        triggerSOS: handlePanicPress
    }));

    const handleCancel = () => {
        setOpen(false);
        setCountdown(null);
        stopRecording();
    };

    const sendSOS = async () => {
        setSending(true);
        try {
            // Get current location
            const position = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: true,
                    timeout: 5000
                });
            });

            const location = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
                timestamp: new Date().toISOString()
            };

            // Send SOS alert to backend
            const response = await fetch('http://localhost:5000/api/alerts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    touristId: touristId || null,
                    type: 'SOS',
                    severity: 'CRITICAL',
                    description: `SILENT MODE ACTIVE: PANIC BUTTON PRESSED at ${new Date().toLocaleTimeString()}`,
                    location: location
                })
            });

            if (response.ok) {
                const data = await response.json(); // { success: true, data: alert }
                console.log('SOS sent successfully:', data);
                const newAlertId = data.data.id;
                alertIdRef.current = newAlertId;

                if (onAlertSent) onAlertSent(data);

                // Show success message
                // Do NOT alert() immediately if we want to record silently? 
                // But prompt says "Panic Button". Usually it gives feedback.
                // We'll show feedback but keep recording in background.

                // Record for 10 more seconds then stop
                setTimeout(() => {
                    stopRecording();
                }, 10000);

                alert(`🚨 SOS SENT!\nID: ${newAlertId}\nRecording audio evidence...`);
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to send SOS');
            }
        } catch (error) {
            console.error('Error sending SOS:', error);
            alert(`Failed to send SOS: ${error.message}`);
            stopRecording();
        } finally {
            setSending(false);
            setOpen(false);
            setCountdown(null);
        }
    };

    // ... (rest is same)


    return (
        <>
            <Box
                sx={{
                    position: 'fixed',
                    bottom: 30,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 1000
                }}
            >
                <Button
                    variant="contained"
                    color="error"
                    size="large"
                    onClick={handlePanicPress}
                    disabled={sending}
                    sx={{
                        width: 120,
                        height: 120,
                        borderRadius: '50%',
                        fontSize: '18px',
                        fontWeight: 'bold',
                        boxShadow: '0 8px 24px rgba(211, 47, 47, 0.5)',
                        animation: 'pulse 2s infinite',
                        '@keyframes pulse': {
                            '0%': {
                                boxShadow: '0 0 0 0 rgba(211, 47, 47, 0.7)'
                            },
                            '70%': {
                                boxShadow: '0 0 0 20px rgba(211, 47, 47, 0)'
                            },
                            '100%': {
                                boxShadow: '0 0 0 0 rgba(211, 47, 47, 0)'
                            }
                        }
                    }}
                >
                    <Box sx={{ textAlign: 'center' }}>
                        <WarningIcon sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="h6">{t('panic.help_button')}</Typography>
                    </Box>
                </Button>
            </Box>

            <Dialog open={open} onClose={handleCancel} maxWidth="xs" fullWidth>
                <DialogTitle sx={{ bgcolor: 'error.main', color: 'white', textAlign: 'center' }}>
                    🚨 EMERGENCY ALERT
                </DialogTitle>
                <DialogContent sx={{ textAlign: 'center', pt: 3 }}>
                    {countdown !== null ? (
                        <>
                            <Typography variant="h3" color="error" sx={{ mb: 2 }}>
                                {countdown}
                            </Typography>
                            <Typography variant="body1">
                                {t('panic.sending', { seconds: countdown })}...
                            </Typography>
                            <Typography variant="caption" display="block" sx={{ mt: 2 }}>
                                {t('panic.cancel')}
                            </Typography>
                        </>
                    ) : sending ? (
                        <>
                            <CircularProgress color="error" size={60} sx={{ mb: 2 }} />
                            <Typography variant="body1">
                                {t('panic.help_on_way')}...
                            </Typography>
                        </>
                    ) : null}
                </DialogContent>
                {countdown !== null && (
                    <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
                        <Button onClick={handleCancel} variant="outlined" color="inherit">
                            Cancel
                        </Button>
                    </DialogActions>
                )}
            </Dialog>
        </>
    );
});

export default PanicButton;
