import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Paper,
    TextField,
    IconButton,
    Typography,
    Avatar,
    Container,
    Fab,
    CircularProgress
} from '@mui/material';
import {
    Send,
    Mic,
    MicOff,
    SmartToy,
    Person,
    VolumeUp
} from '@mui/icons-material';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

const AIHelpPage = () => {
    const { t, i18n } = useTranslation();
    const [messages, setMessages] = useState([
        { id: 1, sender: 'ai', text: t('ai_welcome', "Hello! I am your AI Safety Assistant. How can I help you today?") }
    ]);
    const [input, setInput] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [loading, setLoading] = useState(false);

    // Auto-scroll
    const messagesEndRef = useRef(null);

    // Speech Recognition Setup
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = SpeechRecognition ? new SpeechRecognition() : null;

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const handleSend = async (text = input) => {
        if (!text.trim()) return;

        // Add User Message
        const userMsg = { id: Date.now(), sender: 'user', text };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            // Call AI Engine
            const response = await axios.post('http://localhost:8000/chat', {
                message: text,
                language: i18n.language || 'en'
            });

            const aiText = response.data.response;

            // Add AI Message
            const aiMsg = { id: Date.now() + 1, sender: 'ai', text: aiText };
            setMessages(prev => [...prev, aiMsg]);

            // Speak Response
            speak(aiText);

            // Handle Actions
            if (response.data.action === 'trigger_sos') {
                // In real app, trigger panic button logic here or navigate
                // alert("SOS Protocol Initiated");
            }

        } catch (error) {
            console.error("AI Chat Error", error);
            setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'ai', text: "Network error: Unable to reach AI Server. Please ensure the backend is running." }]);
        } finally {
            setLoading(false);
        }
    };

    const toggleMic = () => {
        if (!recognition) {
            alert("Voice recognition not supported in this browser.");
            return;
        }

        if (isListening) {
            recognition.stop();
            setIsListening(false);
        } else {
            recognition.lang = i18n.language === 'hi' ? 'hi-IN' : 'en-US';
            recognition.start();
            setIsListening(true);

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setInput(transcript);
                handleSend(transcript); // Auto-send on finish
                setIsListening(false);
            };

            recognition.onerror = (event) => {
                console.error("Speech error", event.error);
                setIsListening(false);
            };

            recognition.onend = () => {
                setIsListening(false);
            };
        }
    };

    const speak = (text) => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = i18n.language === 'hi' ? 'hi-IN' : 'en-US';
        window.speechSynthesis.speak(utterance);
    };

    return (
        <Container maxWidth="sm" sx={{ height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', pb: 2 }}>
            <Paper
                elevation={3}
                sx={{
                    flexGrow: 1,
                    mb: 2,
                    mt: 2,
                    p: 2,
                    overflowY: 'auto',
                    borderRadius: 4,
                    bgcolor: '#f0f2f5'
                }}
            >
                {messages.map((msg) => (
                    <Box
                        key={msg.id}
                        sx={{
                            display: 'flex',
                            justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                            mb: 2
                        }}
                    >
                        {msg.sender === 'ai' && <Avatar sx={{ bgcolor: 'primary.main', mr: 1 }}><SmartToy /></Avatar>}
                        <Paper
                            sx={{
                                p: 1.5,
                                px: 2,
                                maxWidth: '75%',
                                borderRadius: 4,
                                bgcolor: msg.sender === 'user' ? 'primary.main' : 'white',
                                color: msg.sender === 'user' ? 'white' : 'text.primary',
                                borderTopLeftRadius: msg.sender === 'ai' ? 0 : 4,
                                borderTopRightRadius: msg.sender === 'user' ? 0 : 4,
                            }}
                        >
                            <Typography variant="body1">{msg.text}</Typography>
                        </Paper>
                        {msg.sender === 'user' && <Avatar sx={{ bgcolor: 'secondary.main', ml: 1 }}><Person /></Avatar>}
                    </Box>
                ))}
                {loading && (
                    <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
                        <Avatar sx={{ bgcolor: 'primary.main', mr: 1 }}><SmartToy /></Avatar>
                        <Paper sx={{ p: 1.5, borderRadius: 4, bgcolor: 'white' }}>
                            <Box sx={{ display: 'flex', gap: 0.5 }}>
                                <Box sx={{ width: 8, height: 8, bgcolor: '#999', borderRadius: '50%', animation: 'pulse 1s infinite' }} />
                                <Box sx={{ width: 8, height: 8, bgcolor: '#999', borderRadius: '50%', animation: 'pulse 1s infinite 0.2s' }} />
                                <Box sx={{ width: 8, height: 8, bgcolor: '#999', borderRadius: '50%', animation: 'pulse 1s infinite 0.4s' }} />
                            </Box>
                        </Paper>
                    </Box>
                )}
                <div ref={messagesEndRef} />
            </Paper>

            {/* Input Area */}
            <Paper
                component="form"
                sx={{ p: '2px 4px', display: 'flex', alignItems: 'center', borderRadius: 28 }}
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            >
                <IconButton
                    sx={{ p: '10px', color: isListening ? 'red' : 'default' }}
                    onClick={toggleMic}
                >
                    {isListening ? <MicOff /> : <Mic />}
                </IconButton>

                <TextField
                    sx={{ ml: 1, flex: 1 }}
                    placeholder={isListening ? "Listening..." : "Type a message..."}
                    variant="standard"
                    InputProps={{ disableUnderline: true }}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={isListening}
                />

                <IconButton type="submit" sx={{ p: '10px' }} color="primary" disabled={loading || !input.trim()}>
                    <Send />
                </IconButton>
            </Paper>
        </Container>
    );
};

export default AIHelpPage;
