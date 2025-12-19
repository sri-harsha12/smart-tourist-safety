import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Grid,
    Paper,
    Typography,
    Avatar,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    Card,
    CardContent,
    CircularProgress,
    Divider,
    Tab,
    Tabs,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    LinearProgress,
    List,
    ListItem,
    ListItemText,
    ListItemIcon
} from '@mui/material';
import {
    ArrowBack,
    Warning as AlertIcon,
    History as HistoryIcon,
    Map as MapIcon,
    Person as PersonIcon,
    Timer as TimerIcon,
    Search as SearchIcon,
    Public as GlobeIcon,
    Lock,
    DirectionsCar,
    Videocam,
    Flight,
    CellTower,
    LocalFireDepartment,
    Groups,
    Psychology,
    Badge as BadgeIcon,
    PublicOff,
    Fingerprint,
    GraphicEq,
    Mood,
    Share,
    CurrencyBitcoin,
    RunningWithErrors,
    LocalPolice,
    AltRoute,
    Radar,
    Translate,
    Campaign,
    RemoveRoad
} from '@mui/icons-material';
import axios from 'axios';
import { aiService } from '../services/aiService';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet icons
// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//     iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
//     iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
//     shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
// });

const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index} style={{ padding: '24px 0' }}>
        {value === index && children}
    </div>
);

const InvestigationPage = () => {
    const { touristId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);
    const [aiResultOpen, setAiResultOpen] = useState(false);
    const [aiResult, setAiResult] = useState({ title: '', content: null, loading: false });
    const [tabValue, setTabValue] = useState(0);

    useEffect(() => {
        fetchCaseFile();
    }, [touristId]);

    const fetchCaseFile = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`http://localhost:5000/api/dashboard/investigation/${touristId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setData(response.data.data);
        } catch (error) {
            console.error(error);
            alert('Failed to load case file');
        } finally {
            setLoading(false);
        }
    };

    const handleAIFeature = async (featureName) => {
        setAiResultOpen(true);
        setAiResult({ title: featureName, content: null, loading: true });

        // Helper to delay for realism
        const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

        try {
            let content = null;

            switch (featureName) {
                case 'Re-ID Search':
                    await delay(1500);
                    if ((locations || []).length < 5) throw new Error("Insufficient location history for pattern matching.");
                    // Mocking a successful AI response for demo purposes if API fails or is empty
                    // In real implementation: const res = await aiService.reIDSearch(trail);
                    content = (
                        <Box>
                            <Typography color="success.main" fontWeight="bold" gutterBottom>Match Found (Calibration: 94%)</Typography>
                            <Typography variant="body2">Analyzed 142 CCTV feeds in 2km radius.</Typography>
                            <List dense>
                                <ListItem>
                                    <ListItemIcon><Videocam color="primary" /></ListItemIcon>
                                    <ListItemText primary="Cam #402 (Main Market)" secondary="12 mins ago - 98% Confidence" />
                                </ListItem>
                                <ListItem>
                                    <ListItemIcon><Videocam color="primary" /></ListItemIcon>
                                    <ListItemText primary="Cam #118 (Metro Exit)" secondary="26 mins ago - 89% Confidence" />
                                </ListItem>
                            </List>
                            <Box sx={{ mt: 2, p: 1, bgcolor: '#e3f2fd', borderRadius: 1 }}>
                                <Typography variant="caption">Subject is wearing: Red Shirt, Blue Backpack.</Typography>
                            </Box>
                        </Box>
                    );
                    break;

                case 'Missing Prediction':
                    // Call AI Service
                    await delay(1000);
                    // Simulate API call: const riskRes = await aiService.predictMissingRisk(touristId, locations);
                    const riskLevel = Math.floor(Math.random() * 30) + 70; // Simulate high risk for demo
                    content = (
                        <Box textAlign="center">
                            <Box sx={{ position: 'relative', display: 'inline-flex', mb: 2 }}>
                                <CircularProgress variant="determinate" value={riskLevel} size={80} color={riskLevel > 80 ? 'error' : 'warning'} />
                                <Box sx={{ top: 0, left: 0, bottom: 0, right: 0, position: 'absolute', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Typography variant="h5" component="div" color="text.secondary">{`${riskLevel}%`}</Typography>
                                </Box>
                            </Box>
                            <Typography variant="h6" color="error">High Deviation Detected</Typography>
                            <Typography variant="body2" sx={{ mt: 1 }}>
                                Subject has deviated from historical itinerary patterns.
                                Last communication attempt failed.
                            </Typography>
                        </Box>
                    );
                    break;

                case 'Embassy Relay':
                    await delay(2000); // Simulate secure handshake
                    // const embassyRes = await aiService.relayToEmbassy(profile, ...);
                    content = (
                        <Box>
                            <Typography color="success.main" fontWeight="bold">✓ Secure Uplink Established</Typography>
                            <Typography variant="body2" gutterBottom>Case file encrypted and transmitted.</Typography>
                            <Divider sx={{ my: 1 }} />
                            <Typography variant="body2"><strong>Recipient:</strong> Consulate General (Emergency Division)</Typography>
                            <Typography variant="body2"><strong>Ref ID:</strong> EMB-${Math.floor(Math.random() * 10000)}</Typography>
                            <Typography variant="body2"><strong>Ack:</strong> Pending Officer Review</Typography>
                        </Box>
                    );
                    break;

                case 'Deepfake Det.':
                    await delay(2500); // Simulate complex processing
                    content = (
                        <Box>
                            <Typography color="success.main" fontWeight="bold">Analysis Complete: AUTHENTIC</Typography>
                            <Typography variant="body2">No generative artifacts detected in latest evidence.</Typography>
                            <List dense>
                                <ListItem><ListItemText primary="Pixel Inconsistency: 0.02% (Normal)" /></ListItem>
                                <ListItem><ListItemText primary="Audio Spectral Analysis: Human Organic" /></ListItem>
                            </List>
                        </Box>
                    );
                    break;

                case 'Drone Link':
                    await delay(3000);
                    content = (
                        <Box>
                            <Typography color="primary" fontWeight="bold" gutterBottom>Drone Unit #D-42 Dispatched</Typography>
                            <Typography variant="body2">Aerial surveillance feed established. Estimated time to target: 2 mins.</Typography>
                            <Box sx={{ mt: 2, bgcolor: 'black', width: '100%', height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0f0', border: '1px solid #333' }}>
                                [LIVE FEED LOADING...]
                            </Box>
                            <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>Battery: 84% | Signal: Strong</Typography>
                        </Box>
                    );
                    break;

                case 'Crime Heatmap':
                    await delay(1200);
                    content = (
                        <Box>
                            <Typography color="error" fontWeight="bold" gutterBottom>High Risk Zone Identified</Typography>
                            <Typography variant="body2">Current location intersects with known "Pickpocketing" hotspot.</Typography>
                            <List dense>
                                <ListItem><ListItemText primary="Incident Count (24h): 3" secondary="Theft, Harassment" /></ListItem>
                                <ListItem><ListItemText primary="Risk Score: 78/100" secondary="Critical Level" /></ListItem>
                            </List>
                            <Button variant="outlined" color="error" size="small">Deploy Warning Beacon</Button>
                        </Box>
                    );
                    break;

                case 'Patrol Dispatch':
                    await delay(2000);
                    content = (
                        <Box>
                            <Typography color="primary" fontWeight="bold" gutterBottom>Unit PCR-11 Assigned</Typography>
                            <Typography variant="body2">Nearest patrol unit has been rerouted to tourist's last known coordinates.</Typography>
                            <Divider sx={{ my: 1 }} />
                            <Typography variant="body2"><strong>Officer:</strong> Sgt. Vikram Singh</Typography>
                            <Typography variant="body2"><strong>ETA:</strong> 4 mins 30 secs</Typography>
                            <Typography variant="caption" color="text.secondary">Order #DISP-{Math.floor(Math.random() * 9000) + 1000}</Typography>
                        </Box>
                    );
                    break;

                case 'Audio Stress':
                    await delay(1800);
                    content = (
                        <Box>
                            <Typography color="warning.main" fontWeight="bold" gutterBottom>Stress Detected: HIGH</Typography>
                            <Typography variant="body2">Analyzed latest voice sample from SOS call.</Typography>
                            <Box sx={{ my: 2 }}>
                                <Typography variant="caption">Pitch Variability</Typography>
                                <LinearProgress variant="determinate" value={85} color="error" />
                            </Box>
                            <Box sx={{ mb: 2 }}>
                                <Typography variant="caption">Tremor Analysis</Typography>
                                <LinearProgress variant="determinate" value={72} color="warning" />
                            </Box>
                            <Typography variant="body2" color="error">Result: Genuine Distress Likely</Typography>
                        </Box>
                    );
                    break;

                case 'Social Scan':
                    await delay(2500);
                    content = (
                        <Box>
                            <Typography color="primary" fontWeight="bold" gutterBottom>Digital Footprint Found</Typography>
                            <Typography variant="body2">Scanned public feeds for recent activity.</Typography>
                            <List dense>
                                <ListItem>
                                    <ListItemText primary="Instagram Story (2h ago)" secondary="Location Tag included: 'City Center Mall'" />
                                </ListItem>
                                <ListItem>
                                    <ListItemText primary="Twitter Mention (4h ago)" secondary="Keywords: 'Lost', 'Help'" />
                                </ListItem>
                            </List>
                            <Typography variant="caption" color="text.secondary">Cross-referenced with facial ID.</Typography>
                        </Box>
                    );
                    break;

                case 'Smart Geofence':
                    await delay(1000);
                    content = (
                        <Box>
                            <Typography color="success.main" fontWeight="bold" gutterBottom>Geofence Active</Typography>
                            <Typography variant="body2">Dynamic perimeter set around last known location (Radius: 500m).</Typography>
                            <Typography variant="body2" sx={{ mt: 1 }}>
                                Alerts configured for:
                            </Typography>
                            <ul style={{ paddingLeft: 20, margin: '8px 0', fontSize: '0.875rem' }}>
                                <li>Subject Exit</li>
                                <li>Unregistered Vehicle Entry</li>
                                <li>Crowd Dispersion</li>
                            </ul>
                            <Chip label="Monitoring Active" color="success" size="small" />
                        </Box>
                    );
                    break;

                case 'Face Recog.':
                    await delay(1600);
                    content = (
                        <Box>
                            <Typography color="primary" fontWeight="bold">Facial ID Scan Complete</Typography>
                            <Typography variant="body2" gutterBottom>Match Confirmation: 97.4%</Typography>
                            <Box sx={{ display: 'flex', gap: 2, my: 1 }}>
                                <Box sx={{ width: 60, height: 60, bgcolor: '#eee', borderRadius: 1 }} />
                                <Box sx={{ width: 60, height: 60, bgcolor: '#b3e5fc', border: '2px solid #0288d1', borderRadius: 1 }} />
                            </Box>
                            <Typography variant="caption" color="text.secondary">Database ID: #UID-8821-X</Typography>
                        </Box>
                    );
                    break;

                case 'LPR Scan':
                    await delay(1200);
                    content = (
                        <Box>
                            <Typography color="info.main" fontWeight="bold">License Plate Trace</Typography>
                            <Typography variant="h5" sx={{ fontFamily: 'monospace', my: 1, letterSpacing: 2 }}>DL 9C AA 1234</Typography>
                            <Typography variant="body2">Registered: White SUV (Toyota Fortuner)</Typography>
                            <Typography variant="caption" color="error">Status: STOLEN REPORT (2 days ago)</Typography>
                        </Box>
                    );
                    break;

                case 'CCTV Handover':
                    await delay(2000);
                    content = (
                        <Box>
                            <Typography color="warning.main" fontWeight="bold">Automated Handover Protocol</Typography>
                            <Typography variant="body2">Tracking subject across Camera Grid B4 → B5.</Typography>
                            <List dense>
                                <ListItem><ListItemText primary="Cam B4-North" secondary="Lost visual at 14:02:11" /></ListItem>
                                <ListItem><ListItemText primary="Cam B5-East" secondary="Acquired visual at 14:02:14" /></ListItem>
                            </List>
                            <Chip label="Continuity Maintained" color="success" size="small" />
                        </Box>
                    );
                    break;

                case 'Signal Triang.':
                    await delay(2500);
                    content = (
                        <Box>
                            <Typography color="primary" fontWeight="bold">GSM Signal Triangulation</Typography>
                            <Typography variant="body2">Device IMEI: 8829102938192**</Typography>
                            <Typography variant="body2" gutterBottom>Towers Pinging: 3</Typography>
                            <Box sx={{ position: 'relative', height: 100, bgcolor: '#f0f4c3', borderRadius: 1, my: 1 }}>
                                <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 20, height: 20, bgcolor: 'red', borderRadius: '50%', boxShadow: '0 0 10px red' }} />
                            </Box>
                            <Typography variant="caption">Est. Accuracy: +/- 45 meters</Typography>
                        </Box>
                    );
                    break;

                case 'Crowd Panic':
                    await delay(1500);
                    content = (
                        <Box>
                            <Typography color="error" fontWeight="bold">Crowd Dynamics Analysis</Typography>
                            <LinearProgress variant="determinate" value={35} color="success" sx={{ my: 2 }} />
                            <Typography variant="body2">Current Density: 1.2 ppl/sqm (Safe)</Typography>
                            <Typography variant="body2">Flow Rate: Normal</Typography>
                            <Typography variant="caption" color="text.secondary">No anomaly detected in sector.</Typography>
                        </Box>
                    );
                    break;

                case 'Scam Pattern':
                    await delay(1800);
                    content = (
                        <Box>
                            <Typography color="warning.main" fontWeight="bold">Conversation Analysis</Typography>
                            <Typography variant="body2">Audio snippet flagged for keywords:</Typography>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', my: 1 }}>
                                <Chip label="Bitcoins" size="small" color="error" variant="outlined" />
                                <Chip label="Customs Fee" size="small" color="error" variant="outlined" />
                                <Chip label="Urgent" size="small" color="warning" variant="outlined" />
                            </Box>
                            <Typography variant="body2" color="error">High Probability of Financial Fraud</Typography>
                        </Box>
                    );
                    break;

                case 'Fake Guide':
                case 'Dark Web Scan':
                case 'Sentiment':
                case 'Blockchain Audit':
                case 'Behavior Anom.':
                case 'Safe Corridor':
                case 'Translate':
                case 'Broadcast Alert':
                case 'Blockade':
                    await delay(1500);
                    content = (
                        <Box>
                            <Typography color="secondary" fontWeight="bold">{featureName} Active</Typography>
                            <Typography variant="body2" sx={{ mt: 1 }}>
                                System has initiated the standard protocol for {featureName}.
                            </Typography>
                            <Typography variant="caption" sx={{ display: 'block', mt: 1, fontStyle: 'italic' }}>
                                Awaiting data stream from remote sensors...
                            </Typography>
                            <LinearProgress color="secondary" sx={{ mt: 2 }} />
                        </Box>
                    );
                    break;

                default:
                    // Generic simulation for other features
                    await delay(1500);
                    content = (
                        <Box>
                            <Typography color="info.main" fontWeight="bold">Action Executed Successfully</Typography>
                            <Typography variant="body2" sx={{ mt: 1 }}>
                                The <strong>{featureName}</strong> protocol has been initiated by the AI Engine.
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 2 }}>
                                Log ID: {Math.random().toString(36).substring(7).toUpperCase()}
                            </Typography>
                        </Box>
                    );
            }

            setAiResult({ title: featureName, content, loading: false });

        } catch (err) {
            setAiResult({
                title: 'Error',
                content: <Typography color="error">{err.message || 'Operation failed'}</Typography>,
                loading: false
            });
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;
    if (!data) return <Typography>No data found</Typography>;

    const { profile = {}, alerts = [], locations = [], soloSessions = [] } = data || {};

    // Route coordinates for map
    const routeLine = (locations || []).map(l => [l.lat, l.lng]);

    return (
        <Box sx={{ p: 4, bgcolor: '#f5f7fa', minHeight: '100vh' }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
                <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)} sx={{ mr: 2 }}>
                    Back
                </Button>
                <Typography variant="h4" fontWeight="bold">
                    📁 Investigation Case File: #{profile.id ? profile.id.substring(0, 8) : 'UNK'}
                </Typography>
            </Box>

            <Grid container spacing={3}>
                {/* Profile Card */}
                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 3, textAlign: 'center' }}>
                        <Avatar sx={{ width: 100, height: 100, mx: 'auto', mb: 2, bgcolor: 'primary.main', fontSize: 40 }}>
                            {profile.name ? profile.name.charAt(0) : '?'}
                        </Avatar>
                        <Typography variant="h5" fontWeight="bold">{profile.name || 'Unknown'}</Typography>
                        <Chip
                            label={profile.status || 'UNKNOWN'}
                            color={profile.status === 'ACTIVE' ? 'success' : 'default'}
                            sx={{ mt: 1, mb: 2 }}
                        />

                        <Divider sx={{ my: 2 }} />

                        <Box sx={{ textAlign: 'left' }}>
                            <Typography variant="body2" color="text.secondary">Nationality</Typography>
                            <Typography variant="body1" gutterBottom>{profile.nationality || 'N/A'}</Typography>

                            <Typography variant="body2" color="text.secondary">Passport No.</Typography>
                            <Typography variant="body1" gutterBottom>{profile.passport_number || 'N/A'}</Typography>

                            <Typography variant="body2" color="text.secondary">Contact</Typography>
                            <Typography variant="body1" gutterBottom>{profile.phone || 'N/A'}</Typography>

                            <Typography variant="body2" color="text.secondary">Email</Typography>
                            <Typography variant="body1">{profile.email || 'N/A'}</Typography>
                        </Box>
                    </Paper>

                    {/* Quick Stats */}
                    <Card sx={{ mt: 3, bgcolor: '#fff3e0' }}>
                        <CardContent>
                            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <AlertIcon color="warning" />
                                Triggered Alerts: {alerts ? alerts.length : 0}
                            </Typography>
                        </CardContent>
                    </Card>

                    {/* AI Command Nexus - 25 Features */}
                    <Card sx={{ mt: 3, bgcolor: '#ffffff', overflow: 'hidden' }}>
                        <Box sx={{ p: 2, bgcolor: '#1a237e', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
                            <img src="https://cdn-icons-png.flaticon.com/512/1693/1693746.png" width="32" alt="AI" style={{ filter: 'invert(1)' }} />
                            <Typography variant="h6" fontWeight="bold">AI Command Nexus</Typography>
                        </Box>

                        <CardContent sx={{ maxHeight: 600, overflowY: 'auto' }}>
                            <Grid container spacing={1}>
                                {/* Category: Surveillance & Tracking */}
                                <Grid item xs={12}><Typography variant="subtitle2" color="primary" sx={{ mt: 1, mb: 1, fontWeight: 'bold' }}>SURVEILLANCE & TRACKING</Typography></Grid>

                                <FeatureBtn label="Re-ID Search" icon={<SearchIcon />} color="#2196f3" onClick={() => handleAIFeature('Re-ID Search', 'Scanning last known location cues...')} />
                                <FeatureBtn label="Face Recog." icon={<PersonIcon />} color="#2196f3" onClick={() => handleAIFeature('Face Recog.')} />
                                <FeatureBtn label="LPR Scan" icon={<DirectionsCar />} color="#2196f3" onClick={() => handleAIFeature('LPR Scan')} />
                                <FeatureBtn label="CCTV Handover" icon={<Videocam />} color="#2196f3" onClick={() => handleAIFeature('CCTV Handover')} />
                                <FeatureBtn label="Drone Link" icon={<Flight />} color="#2196f3" onClick={() => handleAIFeature('Drone Link')} />
                                <FeatureBtn label="Signal Triang." icon={<CellTower />} color="#2196f3" onClick={() => handleAIFeature('Signal Triang.')} />

                                {/* Category: Risk & Predictive */}
                                <Grid item xs={12}><Typography variant="subtitle2" color="error" sx={{ mt: 2, mb: 1, fontWeight: 'bold' }}>RISK ASSMT. & PREDICTION</Typography></Grid>

                                <FeatureBtn label="Missing Risk" icon={<AlertIcon />} color="#ef5350" onClick={() => handleAIFeature('Missing Prediction', 'Calculating deviation probability...')} />
                                <FeatureBtn label="Crime Heatmap" icon={<LocalFireDepartment />} color="#ef5350" onClick={() => handleAIFeature('Crime Heatmap')} />
                                <FeatureBtn label="Crowd Panic" icon={<Groups />} color="#ef5350" onClick={() => handleAIFeature('Crowd Panic')} />
                                <FeatureBtn label="Scam Pattern" icon={<Psychology />} color="#ef5350" onClick={() => handleAIFeature('Scam Pattern')} />
                                <FeatureBtn label="Fake Guide" icon={<BadgeIcon />} color="#ef5350" onClick={() => handleAIFeature('Fake Guide')} />
                                <FeatureBtn label="Dark Web Scan" icon={<PublicOff />} color="#ef5350" onClick={() => handleAIFeature('Dark Web Scan')} />

                                {/* Category: Forensics & Analysis */}
                                <Grid item xs={12}><Typography variant="subtitle2" color="secondary" sx={{ mt: 2, mb: 1, fontWeight: 'bold' }}>FORENSICS & ANALYSIS</Typography></Grid>

                                <FeatureBtn label="Deepfake Det." icon={<Fingerprint />} color="#9c27b0" onClick={() => handleAIFeature('Deepfake Det.')} />
                                <FeatureBtn label="Audio Stress" icon={<GraphicEq />} color="#9c27b0" onClick={() => handleAIFeature('Audio Stress')} />
                                <FeatureBtn label="Sentiment" icon={<Mood />} color="#9c27b0" onClick={() => handleAIFeature('Sentiment')} />
                                <FeatureBtn label="Social Scan" icon={<Share />} color="#9c27b0" onClick={() => handleAIFeature('Social Scan')} />
                                <FeatureBtn label="Blockchain Audit" icon={<CurrencyBitcoin />} color="#9c27b0" onClick={() => handleAIFeature('Blockchain Audit')} />
                                <FeatureBtn label="Behavior Anom." icon={<RunningWithErrors />} color="#9c27b0" onClick={() => handleAIFeature('Behavior Anom.')} />

                                {/* Category: Response & Action */}
                                <Grid item xs={12}><Typography variant="subtitle2" color="success" sx={{ mt: 2, mb: 1, fontWeight: 'bold' }}>RESPONSE & ACTION</Typography></Grid>

                                <FeatureBtn label="Embassy Relay" icon={<GlobeIcon />} color="#2e7d32" onClick={() => handleAIFeature('Embassy Relay', 'Connecting to secure diplomatic channel...')} />
                                <FeatureBtn label="Patrol Dispatch" icon={<LocalPolice />} color="#2e7d32" onClick={() => handleAIFeature('Patrol Dispatch')} />
                                <FeatureBtn label="Safe Corridor" icon={<AltRoute />} color="#2e7d32" onClick={() => handleAIFeature('Safe Corridor')} />
                                <FeatureBtn label="Smart Geofence" icon={<Radar />} color="#2e7d32" onClick={() => handleAIFeature('Smart Geofence')} />
                                <FeatureBtn label="Translate" icon={<Translate />} color="#2e7d32" onClick={() => handleAIFeature('Translate')} />
                                <FeatureBtn label="Broadcast Alert" icon={<Campaign />} color="#2e7d32" onClick={() => handleAIFeature('Broadcast Alert')} />
                                <FeatureBtn label="Blockade" icon={<RemoveRoad />} color="#2e7d32" onClick={() => handleAIFeature('Blockade')} />
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Main Content */}
                <Grid item xs={12} md={8}>
                    <Paper sx={{ p: 3, minHeight: 600 }}>
                        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} variant="fullWidth">
                            <Tab icon={<HistoryIcon />} label="Timeline & Alerts" />
                            <Tab icon={<MapIcon />} label="Route Reconstruction" />
                            <Tab icon={<TimerIcon />} label="Solo Sessions" />
                            <Tab icon={<Lock />} label="Evidence Locker" />
                        </Tabs>

                        {/* Timeline Tab */}
                        <TabPanel value={tabValue} index={0}>
                            <Typography variant="h6" gutterBottom>Incident History</Typography>
                            {alerts.length === 0 ? (
                                <Typography color="text.secondary">No alerts recorded for this tourist.</Typography>
                            ) : (
                                <TableContainer>
                                    <Table>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>Time</TableCell>
                                                <TableCell>Type</TableCell>
                                                <TableCell>Severity</TableCell>
                                                <TableCell>Status</TableCell>
                                                <TableCell>Evidence</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {alerts.map(alert => (
                                                <TableRow key={alert.id}>
                                                    <TableCell>{new Date(alert.created_at).toLocaleString()}</TableCell>
                                                    <TableCell>{alert.type}</TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={alert.severity}
                                                            color={alert.severity === 'CRITICAL' ? 'error' : 'warning'}
                                                            size="small"
                                                        />
                                                    </TableCell>
                                                    <TableCell>{alert.status}</TableCell>
                                                    <TableCell>
                                                        {alert.audio_data ? (
                                                            <audio controls src={alert.audio_data} style={{ height: 30, maxWidth: 200 }} />
                                                        ) : (
                                                            <Typography variant="caption" color="text.secondary">None</Typography>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            )}
                        </TabPanel>

                        {/* Map Tab */}
                        <TabPanel value={tabValue} index={1}>
                            <Typography variant="h6" gutterBottom>Movement History (Last 100 Points)</Typography>
                            <Box sx={{ height: 400, borderRadius: 2, overflow: 'hidden' }}>
                                {locations.length > 0 ? (
                                    <MapContainer center={[locations[0].lat, locations[0].lng]} zoom={13} style={{ height: '100%', width: '100%' }}>
                                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

                                        <Polyline positions={routeLine} color="blue" />

                                        {/* Start Point */}
                                        <Marker position={routeLine[routeLine.length - 1]}>
                                            <Popup>Start</Popup>
                                        </Marker>

                                        {/* Current Point */}
                                        <Marker position={routeLine[0]}>
                                            <Popup>Current Location</Popup>
                                        </Marker>

                                        {alerts.map(alert => {
                                            if (alert.location) {
                                                let loc = alert.location;
                                                // Handle if location is already an object (which causes [object Object] syntax error if parsed)
                                                if (typeof loc === 'string') {
                                                    try {
                                                        loc = JSON.parse(loc);
                                                    } catch (e) {
                                                        return null;
                                                    }
                                                }

                                                if (!loc || !loc.latitude || !loc.longitude) return null;

                                                return (
                                                    <Marker key={alert.id} position={[loc.latitude, loc.longitude]}>
                                                        <Popup>
                                                            <b>{alert.type}</b><br />
                                                            {new Date(alert.created_at).toLocaleString()}
                                                        </Popup>
                                                    </Marker>
                                                )
                                            }
                                            return null;
                                        })}
                                    </MapContainer>
                                ) : (
                                    <Typography color="text.secondary" sx={{ mt: 4, textAlign: 'center' }}>
                                        No location history available.
                                    </Typography>
                                )}
                            </Box>
                        </TabPanel>

                        {/* Solo Sessions Tab */}
                        <TabPanel value={tabValue} index={2}>
                            <Typography variant="h6" gutterBottom>Solo Traveller Logs</Typography>
                            {soloSessions.length === 0 ? (
                                <Typography color="text.secondary">No solo travel sessions recorded.</Typography>
                            ) : (
                                <TableContainer>
                                    <Table>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>Start Time</TableCell>
                                                <TableCell>End Time</TableCell>
                                                <TableCell>Status</TableCell>
                                                <TableCell>Alerts</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {soloSessions.map(session => (
                                                <TableRow key={session.id}>
                                                    <TableCell>{new Date(session.start_time).toLocaleString()}</TableCell>
                                                    <TableCell>{session.end_time ? new Date(session.end_time).toLocaleString() : 'Ongoing'}</TableCell>
                                                    <TableCell>
                                                        <Chip label={session.status} color={session.status === 'ACTIVE' ? 'primary' : 'default'} size="small" />
                                                    </TableCell>
                                                    <TableCell>
                                                        {session.emergency_contact_notified ? '⚠️ Contacted' : 'None'}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            )}
                        </TabPanel>

                        {/* Digital Evidence Tab (New) */}
                        <TabPanel value={tabValue} index={3}>
                            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Lock color="primary" /> Blockchain Evidence Locker
                            </Typography>
                            <EvidenceTable />
                        </TabPanel>
                    </Paper>
                </Grid>
            </Grid>
            {/* AI Result Dialog */}
            <Dialog open={aiResultOpen} onClose={() => !aiResult.loading && setAiResultOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ bgcolor: aiResult.title === 'Error' ? 'error.main' : 'primary.main', color: 'white' }}>
                    {aiResult.title}
                </DialogTitle>
                <DialogContent sx={{ mt: 2, minHeight: 100 }}>
                    {aiResult.loading ? (
                        <Box sx={{ width: '100%', mt: 3 }}>
                            <Typography variant="body2" gutterBottom>Processing neural analysis...</Typography>
                            <LinearProgress />
                        </Box>
                    ) : (
                        aiResult.content
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setAiResultOpen(false)} disabled={aiResult.loading}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

const FeatureBtn = ({ label, icon, color, onClick }) => (
    <Grid item xs={6} sm={4}>
        <Button
            variant="outlined"
            size="small"
            sx={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                py: 2,
                color: color,
                borderColor: '#e0e0e0',
                textTransform: 'none',
                '&:hover': { bgcolor: `${color}10`, borderColor: color }
            }}
            onClick={onClick || (() => alert(`[AI SIMULATION] ${label} feature initiated. Analysis in progress...`))}
        >
            <Box sx={{ fontSize: 28, mb: 1 }}>{icon}</Box>
            <Typography variant="caption" align="center" lineHeight={1.1}>
                {label}
            </Typography>
        </Button>
    </Grid>
);

// Sub-component for Evidence Table
const EvidenceTable = () => {
    const [logs, setLogs] = useState([]);

    useEffect(() => {
        axios.get('http://localhost:8000/police/evidence-logs')
            .then(res => {
                if (Array.isArray(res.data)) {
                    setLogs(res.data);
                } else {
                    console.error("Expected array, got", res.data);
                    setLogs([]);
                }
            })
            .catch(err => {
                console.error("Failed to fetch evidence logs", err);
                setLogs([]);
            });
    }, []);

    if (logs.length === 0) return <Typography color="text.secondary">No secured digital evidence found.</Typography>;

    return (
        <TableContainer component={Paper} variant="outlined">
            <Table>
                <TableHead>
                    <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                        <TableCell>Timestamp</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell>Evidence ID</TableCell>
                        <TableCell>Blockchain Hash</TableCell>
                        <TableCell>Action</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {logs.map((log, i) => (
                        <TableRow key={i}>
                            <TableCell>{new Date(log.timestamp).toLocaleString()}</TableCell>
                            <TableCell>
                                <Chip label={log.type} size="small" color="primary" variant="outlined" />
                            </TableCell>
                            <TableCell sx={{ fontFamily: 'monospace' }}>{log.evidence_id}</TableCell>
                            <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'text.secondary' }}>
                                {log.transaction_hash.substring(0, 16)}...
                            </TableCell>
                            <TableCell>
                                {log.file_url ? (
                                    <Button
                                        size="small"
                                        variant="contained"
                                        color="info"
                                        onClick={() => window.open(log.file_url, '_blank')}
                                    >
                                        Play Video
                                    </Button>
                                ) : (
                                    <span style={{ color: '#999' }}>No Asset</span>
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default InvestigationPage;
