import React from 'react';
import { Box, Card, CardContent, Typography, Avatar, Chip, Divider } from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import { Shield as ShieldIcon, CheckCircle as CheckIcon } from '@mui/icons-material';

const DigitalID = ({ tourist }) => {
    if (!tourist) {
        return (
            <Card sx={{ maxWidth: 400, mx: 'auto', mt: 3 }}>
                <CardContent>
                    <Typography>No tourist data available</Typography>
                </CardContent>
            </Card>
        );
    }

    const qrData = JSON.stringify({
        id: tourist.id,
        name: tourist.name,
        nationality: tourist.nationality,
        passport: tourist.passport_number,
        validUntil: tourist.departure_date
    });

    return (
        <Card
            sx={{
                maxWidth: 400,
                mx: 'auto',
                mt: 3,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                borderRadius: 3,
                boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
            }}
        >
            <CardContent>
                {/* Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <ShieldIcon sx={{ fontSize: 32, mr: 1 }} />
                    <Typography variant="h6" fontWeight="bold">
                        Digital Tourist ID
                    </Typography>
                </Box>

                <Divider sx={{ bgcolor: 'rgba(255,255,255,0.3)', mb: 2 }} />

                {/* Tourist Info */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Avatar
                        sx={{
                            width: 80,
                            height: 80,
                            mr: 2,
                            bgcolor: 'white',
                            color: 'primary.main',
                            fontSize: 32,
                            fontWeight: 'bold'
                        }}
                    >
                        {tourist.name?.charAt(0)}
                    </Avatar>
                    <Box>
                        <Typography variant="h5" fontWeight="bold">
                            {tourist.name}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            {tourist.nationality}
                        </Typography>
                        <Chip
                            icon={<CheckIcon />}
                            label={tourist.status || 'ACTIVE'}
                            size="small"
                            sx={{
                                mt: 1,
                                bgcolor: 'rgba(76, 175, 80, 0.9)',
                                color: 'white'
                            }}
                        />
                    </Box>
                </Box>

                {/* Details */}
                <Box sx={{ bgcolor: 'rgba(255,255,255,0.1)', p: 2, borderRadius: 2, mb: 2 }}>
                    <InfoRow label="ID" value={tourist.id?.substring(0, 8) + '...'} />
                    <InfoRow label="Passport" value={tourist.passport_number} />
                    <InfoRow label="Arrival" value={new Date(tourist.arrival_date).toLocaleDateString()} />
                    <InfoRow label="Departure" value={new Date(tourist.departure_date).toLocaleDateString()} />
                    <InfoRow label="Risk Score" value={tourist.risk_score || 0} />
                </Box>

                {/* QR Code */}
                <Box sx={{
                    bgcolor: 'white',
                    p: 2,
                    borderRadius: 2,
                    textAlign: 'center'
                }}>
                    <QRCodeSVG
                        value={qrData}
                        size={150}
                        level="H"
                        includeMargin={true}
                    />
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                        Scan for verification
                    </Typography>
                </Box>

                {/* Footer */}
                <Typography
                    variant="caption"
                    sx={{
                        display: 'block',
                        textAlign: 'center',
                        mt: 2,
                        opacity: 0.8
                    }}
                >
                    Tourist Safety Command Center • India
                </Typography>
            </CardContent>
        </Card>
    );
};

const InfoRow = ({ label, value }) => (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="body2" sx={{ opacity: 0.8 }}>
            {label}:
        </Typography>
        <Typography variant="body2" fontWeight="bold">
            {value}
        </Typography>
    </Box>
);

export default DigitalID;
