import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Container,
    Paper,
    Button,
    Grid,
    Card,
    CardContent,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    List,
    ListItem,
    ListItemText,
    ListItemAvatar,
    Avatar,
    Chip,
    IconButton
} from '@mui/material';
import {
    Group,
    GroupAdd,
    ContentCopy,
    Person,
    LocationOn,
    ArrowBack
} from '@mui/icons-material';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useTranslation } from 'react-i18next';

// Fix Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const GroupSafetyPage = () => {
    const { t } = useTranslation();
    const [groups, setGroups] = useState([]);
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(false);

    // Dialogs
    const [openCreate, setOpenCreate] = useState(false);
    const [openJoin, setOpenJoin] = useState(false);
    const [groupName, setGroupName] = useState('');
    const [inviteCode, setInviteCode] = useState('');

    const touristId = localStorage.getItem('touristId');
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    useEffect(() => {
        fetchMyGroups();
    }, []);

    useEffect(() => {
        if (selectedGroup) {
            fetchMembers(selectedGroup.id);
            // Poll members location every 30s
            const interval = setInterval(() => fetchMembers(selectedGroup.id), 30000);
            return () => clearInterval(interval);
        }
    }, [selectedGroup]);

    const fetchMyGroups = async () => {
        try {
            const res = await axios.get(`${API_URL}/groups/my-groups/${touristId}`);
            if (res.data.success) {
                setGroups(res.data.groups);
            }
        } catch (e) {
            console.error("Failed to fetch groups", e);
        }
    };

    const fetchMembers = async (groupId) => {
        try {
            const res = await axios.get(`${API_URL}/groups/${groupId}/members`);
            if (res.data.success) {
                setMembers(res.data.members);
            }
        } catch (e) {
            console.error("Failed to fetch members", e);
        }
    };

    const handleCreateGroup = async () => {
        if (!groupName) return;
        try {
            await axios.post(`${API_URL}/groups/create`, {
                touristId,
                groupName
            });
            setOpenCreate(false);
            setGroupName('');
            fetchMyGroups();
            alert("Group created!");
        } catch (e) {
            alert("Failed to create group");
        }
    };

    const handleJoinGroup = async () => {
        if (!inviteCode) return;
        try {
            const res = await axios.post(`${API_URL}/groups/join`, {
                touristId,
                code: inviteCode
            });
            if (res.data.success) {
                setOpenJoin(false);
                setInviteCode('');
                fetchMyGroups();
                alert(res.data.message);
            }
        } catch (e) {
            alert(e.response?.data?.message || "Failed to join group");
        }
    };

    const copyCode = (code) => {
        navigator.clipboard.writeText(code);
        alert("Invite code copied: " + code);
    };

    // Render Group Details View
    if (selectedGroup) {
        return (
            <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5', pb: 4 }}>
                <Paper sx={{ p: 2, bgcolor: 'primary.main', color: 'white', borderRadius: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <IconButton color="inherit" onClick={() => setSelectedGroup(null)} sx={{ mr: 1 }}>
                            <ArrowBack />
                        </IconButton>
                        <Box sx={{ flexGrow: 1 }}>
                            <Typography variant="h6" fontWeight="bold">{selectedGroup.name}</Typography>
                            <Typography variant="caption">
                                Code: {selectedGroup.code}
                                <IconButton size="small" color="inherit" onClick={() => copyCode(selectedGroup.code)}>
                                    <ContentCopy fontSize="inherit" />
                                </IconButton>
                            </Typography>
                        </Box>
                    </Box>
                </Paper>

                {/* Map View */}
                <Box sx={{ height: '50vh', position: 'relative' }}>
                    {members.length > 0 && (
                        <MapContainer
                            center={[
                                members[0].location?.latitude || 20.5937,
                                members[0].location?.longitude || 78.9629
                            ]}
                            zoom={5}
                            style={{ height: '100%', width: '100%' }}
                        >
                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                            {members.map(member => member.location && (
                                <Marker
                                    key={member.id}
                                    position={[member.location.latitude, member.location.longitude]}
                                >
                                    <Popup>
                                        <b>{member.name}</b><br />
                                        Last seen: {new Date(member.last_seen).toLocaleTimeString()}
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    )}
                    {members.every(m => !m.location) && (
                        <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }}>
                            <Typography>No location data available yet</Typography>
                        </Box>
                    )}
                </Box>

                {/* Member List */}
                <Container sx={{ mt: 2 }}>
                    <Typography variant="h6" gutterBottom>Family Members ({members.length})</Typography>
                    <Paper>
                        <List>
                            {members.map((member, index) => (
                                <React.Fragment key={member.id}>
                                    <ListItem>
                                        <ListItemAvatar>
                                            <Avatar sx={{ bgcolor: 'secondary.main' }}>
                                                {member.name.charAt(0)}
                                            </Avatar>
                                        </ListItemAvatar>
                                        <ListItemText
                                            primary={member.name}
                                            secondary={member.last_seen ?
                                                `📍 Last seen: ${new Date(member.last_seen).toLocaleTimeString()}` :
                                                "Offline"
                                            }
                                        />
                                        {member.location && (
                                            <IconButton color="primary" onClick={() => window.open(`https://maps.google.com/?q=${member.location.latitude},${member.location.longitude}`)}>
                                                <LocationOn />
                                            </IconButton>
                                        )}
                                    </ListItem>
                                    {index < members.length - 1 && <Box sx={{ borderBottom: '1px solid #eee' }} />}
                                </React.Fragment>
                            ))}
                        </List>
                    </Paper>
                </Container>
            </Box>
        );
    }

    // Render Group List View
    return (
        <Container sx={{ py: 4 }}>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
                👨‍👩‍👧‍👦 Family & Group Safety
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
                Create a private group to track your family members' location in real-time.
            </Typography>

            <Grid container spacing={2} sx={{ mb: 4 }}>
                <Grid item xs={6}>
                    <Button
                        fullWidth
                        variant="contained"
                        startIcon={<GroupAdd />}
                        onClick={() => setOpenCreate(true)}
                    >
                        Create Group
                    </Button>
                </Grid>
                <Grid item xs={6}>
                    <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<Group />}
                        onClick={() => setOpenJoin(true)}
                    >
                        Join Group
                    </Button>
                </Grid>
            </Grid>

            <Typography variant="h6" gutterBottom>My Groups</Typography>
            {groups.length === 0 ? (
                <Paper sx={{ p: 4, textAlign: 'center', bgcolor: '#f5f5f5' }}>
                    <Typography color="text.secondary">You haven't joined any groups yet.</Typography>
                </Paper>
            ) : (
                <Grid container spacing={2}>
                    {groups.map(group => (
                        <Grid item xs={12} key={group.id}>
                            <Card
                                sx={{ cursor: 'pointer', '&:hover': { boxShadow: 3 } }}
                                onClick={() => setSelectedGroup(group)}
                            >
                                <CardContent>
                                    <Typography variant="subtitle1" fontWeight="bold">{group.name}</Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Members: {group.member_count} • Code: {group.code}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            {/* Create Dialog */}
            <Dialog open={openCreate} onClose={() => setOpenCreate(false)}>
                <DialogTitle>Create New Group</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus margin="dense" label="Group Name" fullWidth
                        value={groupName} onChange={(e) => setGroupName(e.target.value)}
                        placeholder="e.g., Sharma Family Trip"
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenCreate(false)}>Cancel</Button>
                    <Button onClick={handleCreateGroup} variant="contained">Create</Button>
                </DialogActions>
            </Dialog>

            {/* Join Dialog */}
            <Dialog open={openJoin} onClose={() => setOpenJoin(false)}>
                <DialogTitle>Join Existing Group</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus margin="dense" label="Enter Invite Code" fullWidth
                        value={inviteCode} onChange={(e) => setInviteCode(e.target.value)}
                        placeholder="e.g., A7X9P2"
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenJoin(false)}>Cancel</Button>
                    <Button onClick={handleJoinGroup} variant="contained">Join</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default GroupSafetyPage;
