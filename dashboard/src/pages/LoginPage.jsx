import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Card,
    CardContent,
    TextField,
    Button,
    Typography,
    InputAdornment,
    IconButton,
    Alert
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    Security,
    Login as LoginIcon
} from '@mui/icons-material';
import axios from 'axios';

const LoginPage = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // REAL LOGIN
            const response = await axios.post('http://localhost:5000/api/auth/login', {
                username: formData.username,
                password: formData.password
            });

            // Check for nested data structure from backend
            // Backend returns: { success: true, data: { token: "...", user: {...} } }
            if (response.data && response.data.data && response.data.data.token) {
                localStorage.setItem('token', response.data.data.token);

                if (response.data.data.user) {
                    localStorage.setItem('user', JSON.stringify(response.data.data.user));
                }
                navigate('/');
            } else {
                console.error('Unexpected response structure:', response.data);
                setError('Invalid response from server');
            }
        } catch (err) {
            console.error('Login error:', err);
            setError(err.response?.data?.message || 'Login failed. Is the backend running?');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(45deg, #0a1929 30%, #132f4c 90%)',
            }}
        >
            <Card sx={{ maxWidth: 400, width: '100%', mx: 2, borderRadius: 4, boxShadow: 24 }}>
                <CardContent sx={{ p: 4 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
                        <Box sx={{ p: 2, bgcolor: 'primary.main', borderRadius: '50%', mb: 2 }}>
                            <Security sx={{ fontSize: 40, color: 'white' }} />
                        </Box>
                        <Typography variant="h5" fontWeight="bold" align="center">
                            Command Center Login
                        </Typography>
                        <Typography variant="body2" color="textSecondary" align="center">
                            Smart Tourist Safety System
                        </Typography>
                    </Box>

                    {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                    <form onSubmit={handleSubmit}>
                        <TextField
                            fullWidth
                            label="Username"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            margin="normal"
                            variant="outlined"
                            InputProps={{ sx: { borderRadius: 2 } }}
                        />
                        <TextField
                            fullWidth
                            label="Password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            value={formData.password}
                            onChange={handleChange}
                            margin="normal"
                            variant="outlined"
                            InputProps={{
                                sx: { borderRadius: 2 },
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <Button
                            fullWidth
                            type="submit"
                            variant="contained"
                            size="large"
                            disabled={loading}
                            startIcon={<LoginIcon />}
                            sx={{ mt: 3, mb: 2, py: 1.5, borderRadius: 2, fontSize: '1rem' }}
                        >
                            {loading ? 'Logging in...' : 'Access Dashboard'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </Box>
    );
};

export default LoginPage;
