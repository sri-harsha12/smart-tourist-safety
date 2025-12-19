import { useState, useEffect, useRef } from 'react';

const useVoiceSOS = (triggerSOS) => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const recognitionRef = useRef(null);
    const isListeningRef = useRef(false);

    useEffect(() => {
        // Check browser support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.warn('Speech Recognition not supported in this browser');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US'; // Default to English, can be dynamic

        recognition.onstart = () => {
            setIsListening(true);
            isListeningRef.current = true;
        };

        recognition.onend = () => {
            // Auto-restart to keep listening (always-on mode for safety)
            if (isListeningRef.current) {
                try {
                    recognition.start();
                } catch (e) {
                    setIsListening(false);
                    isListeningRef.current = false;
                }
            } else {
                setIsListening(false);
            }
        };

        recognition.onresult = (event) => {
            let currentTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                currentTranscript += event.results[i][0].transcript;
            }

            const command = currentTranscript.toLowerCase().trim();
            setTranscript(command);
            console.log('Voice heard:', command);

            // Keywords to trigger SOS
            const keywords = ['help', 'sos', 'emergency', 'bachao', 'save me'];

            if (keywords.some(keyword => command.includes(keyword))) {
                console.log('🚨 VOICE SOS TRIGGERED!');
                triggerSOS();
                recognition.stop(); // Stop listening after trigger
                isListeningRef.current = false; // Stop auto-restart
            }
        };

        recognitionRef.current = recognition;

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, [triggerSOS]);

    const toggleListening = () => {
        if (isListening) {
            isListeningRef.current = false;
            recognitionRef.current?.stop();
            setIsListening(false);
        } else {
            try {
                isListeningRef.current = true;
                recognitionRef.current?.start();
                setIsListening(true);
            } catch (error) {
                console.error('Error starting speech recognition:', error);
                isListeningRef.current = false;
            }
        }
    };

    return { isListening, toggleListening, transcript };
};

export default useVoiceSOS;
