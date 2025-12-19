import React, { useState, useEffect, useRef } from 'react';
import { Box, Container, Typography, Button, Card, LinearProgress, Alert } from '@mui/material';
import { Videocam, CloudUpload, Lock } from '@mui/icons-material';
import axios from 'axios';

const DigitalWitnessPage = () => {
    const [recording, setRecording] = useState(false);
    const [timer, setTimer] = useState(0);
    const [uploading, setUploading] = useState(false);
    const [evidenceId, setEvidenceId] = useState(null);
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);
    const [stream, setStream] = useState(null);

    // Camera handling
    useEffect(() => {
        startCamera();
        return () => stopCamera();
    }, []);

    const startCamera = async () => {
        try {
            console.log("Requesting camera access...");
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            console.log("Camera access granted.");
            streamRef.current = mediaStream; // Store in ref
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                videoRef.current.play().catch(e => console.error("Play error:", e));
            }
            setStream(mediaStream); // Store in state for UI
        } catch (err) {
            console.error("Camera access denied or unsafe context:", err);
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            console.log("Stopping camera tracks...");
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
            setStream(null);
        }
    };

    useEffect(() => {
        let interval;
        if (recording) {
            interval = setInterval(() => setTimer(t => t + 1), 1000);
        } else {
            setTimer(0);
        }
        return () => clearInterval(interval);
    }, [recording]);

    const formatTime = (s) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec < 10 ? '0' : ''}${sec}`;
    };

    const startRecording = () => {
        if (!streamRef.current) return;

        const mediaRecorder = new MediaRecorder(streamRef.current, {
            mimeType: 'video/webm' // Standard for web recording
        });

        mediaRecorderRef.current = mediaRecorder;
        chunksRef.current = [];

        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) chunksRef.current.push(e.data);
        };

        mediaRecorder.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: 'video/webm' });
            uploadEvidence(blob);
        };

        mediaRecorder.start();
        setRecording(true);
        setEvidenceId(null);
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && recording) {
            mediaRecorderRef.current.stop();
            setRecording(false);
        }
    };

    const toggleRecording = () => {
        if (recording) {
            if (confirm("Stop recording and secure evidence?")) {
                stopRecording();
            }
        } else {
            startRecording();
        }
    };

    const uploadEvidence = async (videoBlob) => {
        setUploading(true);
        try {
            const API_URL = import.meta.env.VITE_AI_ENGINE_URL || 'http://localhost:8000';

            // Get touristId from local storage or use dummy
            const touristData = localStorage.getItem('touristData');
            const touristId = touristData ? JSON.parse(touristData).id : "anonymous-witness";

            // Create FormData
            const formData = new FormData();
            formData.append("file", videoBlob, "evidence_video.webm");
            formData.append("touristId", touristId);
            formData.append("duration", timer.toString());

            const res = await axios.post(`${API_URL}/evidence/secure`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.data.success) {
                setEvidenceId(res.data.evidence_id);
            } else {
                throw new Error("Blockchain securing failed");
            }
        } catch (e) {
            console.error("Upload error:", e);
            const errorDetail = e.response?.data?.detail || e.message;
            alert(`Upload failed: ${errorDetail}`);
        } finally {
            setUploading(false);
        }
    };

    return (
        <Container maxWidth="sm" sx={{ py: 4, textAlign: 'center' }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
                👁️ Digital Witness
            </Typography>
            <Typography paragraph color="text.secondary">
                Record evidence and instantly secure it on the Blockchain so it cannot be tampered with.
            </Typography>

            <Card sx={{
                height: 480,
                bgcolor: '#000',
                color: '#fff',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                mb: 3,
                position: 'relative',
                borderRadius: 4,
                overflow: 'hidden'
            }}>
                <video
                    ref={videoRef}
                    playsInline
                    muted
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: stream ? 'block' : 'none'
                    }}
                />

                {!stream && (
                    <Box sx={{ position: 'absolute', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <Videocam sx={{ fontSize: 80, color: '#333' }} />
                        <Typography sx={{ mt: 2, color: '#666' }}>Camera Access Required</Typography>
                        <Button onClick={startCamera} size="small" variant="outlined" sx={{ mt: 1, color: '#aaa', borderColor: '#444' }}>
                            Try Enabling Camera
                        </Button>
                    </Box>
                )}

                {recording && (
                    <Box sx={{ position: 'absolute', top: 20, right: 20, display: 'flex', alignItems: 'center', gap: 1, zIndex: 2, bgcolor: 'rgba(0,0,0,0.5)', px: 1, borderRadius: 1 }}>
                        <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: 'red', animation: 'pulse 1s infinite' }} />
                        <Typography variant="h6" fontWeight="bold">{formatTime(timer)}</Typography>
                    </Box>
                )}
            </Card>

            {uploading && <LinearProgress sx={{ mb: 2 }} />}

            {evidenceId ? (
                <Alert severity="success" icon={<Lock />} sx={{ textAlign: 'left' }}>
                    <Typography variant="subtitle1" fontWeight="bold">Evidence Secured!</Typography>
                    <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>ID: {evidenceId}</Typography>
                    <Typography variant="caption">Stored on Immutable Ledger</Typography>
                    <Button size="small" onClick={() => setEvidenceId(null)} sx={{ mt: 1 }}>Record New</Button>
                </Alert>
            ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Button
                        variant="contained"
                        color={recording ? "error" : "primary"}
                        size="large"
                        fullWidth
                        onClick={toggleRecording}
                        startIcon={recording ? <CloudUpload /> : <Videocam />}
                        disabled={uploading}
                        sx={{ height: 60, fontSize: '1.2rem' }}
                    >
                        {recording ? 'STOP & SECURE' : 'START RECORDING'}
                    </Button>

                    {!recording && (
                        <Button
                            variant="outlined"
                            color="error"
                            size="large"
                            fullWidth
                            onClick={stopCamera}
                            disabled={!stream}
                            sx={{ mt: 1, borderColor: '#ef5350', color: '#ef5350' }}
                        >
                            {stream ? 'Turn Off Camera' : 'Camera Off'}
                        </Button>
                    )}
                </Box>
            )}
        </Container>
    );
};

export default DigitalWitnessPage;
