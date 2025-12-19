import io from 'socket.io-client';

// Connect to the backend Socket.IO server
const SOCKET_URL = 'http://localhost:5000';

const socket = io(SOCKET_URL, {
    transports: ['websocket'],
    autoConnect: true,
    reconnection: true,
});

socket.on('connect', () => {
    console.log('Connected to WebSocket server');
    // Subscribe to dashboard room to receive alerts
    socket.emit('subscribe_dashboard');
    console.log('Subscribed to dashboard room');
});

socket.on('disconnect', () => {
    console.log('Disconnected from WebSocket server');
});

export default socket;
