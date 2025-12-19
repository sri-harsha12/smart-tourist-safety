import React, { useRef, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, Image, OrbitControls, Float, Stars, Sparkles, Html } from '@react-three/drei';
import * as THREE from 'three';
import { useNavigate } from 'react-router-dom';
import places from '../data/famousPlaces.json';
import { Typography, Box, IconButton, CircularProgress } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const ErrorFallback = ({ error }) => (
    <Box sx={{ color: 'red', p: 3, zIndex: 99999, position: 'absolute', top: 50, left: 0, bgcolor: 'rgba(0,0,0,0.9)' }}>
        <Typography variant="h5">3D Render Error:</Typography>
        <pre style={{ whiteSpace: 'pre-wrap' }}>{error?.message}</pre>
        <Typography variant="caption">Check console for details.</Typography>
    </Box>
);

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("3D Error captured:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return <ErrorFallback error={this.state.error} />;
        }
        return this.props.children;
    }
}

const PlaceCard = ({ place, position, onClick }) => {
    const meshRef = useRef();
    const [hovered, setHover] = useState(false);

    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
            meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.1;

            const scale = hovered ? 1.2 : 1;
            meshRef.current.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.1);
        }
    });

    return (
        <group position={position}>
            <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
                <mesh
                    ref={meshRef}
                    onClick={() => onClick(place)}
                    onPointerOver={() => setHover(true)}
                    onPointerOut={() => setHover(false)}
                >
                    {/* Card Background: 2.5 width, 3.5 height */}
                    <boxGeometry args={[2.5, 3.5, 0.1]} />
                    <meshStandardMaterial color={hovered ? "#ffcf40" : "#ffffff"} roughness={0.3} metalness={0.1} />

                    {/* Image */}
                    <Suspense fallback={null}>
                        <Image
                            url={place.image}
                            position={[0, 0.5, 0.06]}
                            scale={[1.5, 1.5]}
                            transparent
                            opacity={1}
                        />
                    </Suspense>

                    {/* Text Title */}
                    <Text
                        position={[0, -0.8, 0.06]}
                        fontSize={0.2}
                        color="#000000"
                        anchorX="center"
                        maxWidth={2}
                    >
                        {place.name}
                    </Text>

                    {/* Text Location */}
                    <Text
                        position={[0, -1.2, 0.06]}
                        fontSize={0.12}
                        color="#555555"
                        anchorX="center"
                        maxWidth={2}
                    >
                        {place.location}
                    </Text>
                </mesh>
            </Float>
        </group>
    );
};

const Loader = () => {
    return (
        <Html center>
            <Box sx={{ color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <CircularProgress color="inherit" />
                <Typography variant="h6" sx={{ mt: 2 }}>Loading 3D World...</Typography>
            </Box>
        </Html>
    );
};

const Places3DExplorer = () => {
    const navigate = useNavigate();
    const [selectedPlace, setSelectedPlace] = useState(null);

    // Calculate positions in a circle
    const radius = 5;
    const placeNodes = places.map((place, index) => {
        const angle = (index / places.length) * Math.PI * 2;
        const x = Math.sin(angle) * radius;
        const z = Math.cos(angle) * radius - 2;
        return {
            ...place,
            position: [x, 0, z]
        };
    });

    return (
        <React.Fragment>
            <Box sx={{
                width: '100vw',
                height: '100vh',
                background: '#0f172a',
                position: 'fixed',
                top: 0,
                left: 0,
                zIndex: 9999,
                overflow: 'hidden'
            }}>
                <Box sx={{ position: 'absolute', top: 20, left: 20, zIndex: 10 }}>
                    <IconButton onClick={() => navigate('/home')} sx={{ color: 'white' }}>
                        <ArrowBackIcon fontSize="large" />
                    </IconButton>
                    <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold', ml: 2, display: 'inline' }}>
                        Famous Places in India
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#aaa', ml: 2 }}>
                        Explore top destinations in 3D
                    </Typography>
                </Box>

                <ErrorBoundary>
                    <Canvas camera={{ position: [0, 0, 8], fov: 50 }}>
                        <ambientLight intensity={0.5} />
                        <pointLight position={[10, 10, 10]} intensity={1} />

                        <Suspense fallback={<Loader />}>
                            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                            <Sparkles count={50} scale={12} size={4} speed={0.4} opacity={0.5} color="#ffd700" />

                            <group position={[0, -0.5, 0]}>
                                {placeNodes.map((place, idx) => (
                                    <PlaceCard
                                        key={idx}
                                        place={place}
                                        position={place.position}
                                        onClick={setSelectedPlace}
                                    />
                                ))}
                            </group>
                        </Suspense>

                        <OrbitControls
                            enableZoom={false}
                            autoRotate
                            autoRotateSpeed={0.5}
                            maxPolarAngle={Math.PI / 2}
                            minPolarAngle={Math.PI / 2}
                        />
                    </Canvas>
                </ErrorBoundary>

                {selectedPlace && (
                    <Box
                        sx={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            width: '100%',
                            p: 3,
                            background: 'rgba(0,0,0,0.85)',
                            backdropFilter: 'blur(10px)',
                            borderTop: '1px solid rgba(255,255,255,0.1)',
                            transform: 'translateY(0)',
                            transition: 'transform 0.3s ease-in-out',
                            color: 'white',
                            zIndex: 20,
                            maxHeight: '40vh',
                            overflowY: 'auto'
                        }}
                    >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                            <Typography variant="h4">{selectedPlace.name}</Typography>
                            <IconButton onClick={() => setSelectedPlace(null)} sx={{ color: 'white' }}>
                                x
                            </IconButton>
                        </Box>
                        <Typography variant="subtitle1" sx={{ color: '#aaa', mb: 2 }}>{selectedPlace.location}</Typography>
                        <Typography variant="body1">{selectedPlace.description}</Typography>
                        <Box sx={{ mt: 2 }}>
                            <Typography variant="caption" sx={{
                                bgcolor: selectedPlace.riskLevel === 'Low' ? 'success.main' : 'warning.main',
                                px: 1, py: 0.5, borderRadius: 1, fontWeight: 'bold'
                            }}>
                                Safety Score: {selectedPlace.riskLevel === 'Low' ? 'High (Safe)' : 'Moderate'}
                            </Typography>
                        </Box>
                    </Box>
                )}
            </Box>
        </React.Fragment>
    );
};

export default Places3DExplorer;
