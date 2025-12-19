import React, { useState, useEffect } from 'react';
import { Box } from '@mui/material';

const images = [
    '/bg-slideshow/bg1.jpg',
    '/bg-slideshow/bg2.jpg',
    '/bg-slideshow/bg3.jpg',
    '/bg-slideshow/bg4.jpg'
];

const BackgroundSlideshow = () => {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        // Preload images
        images.forEach((src) => {
            const img = new Image();
            img.src = src;
        });

        const interval = setInterval(() => {
            setIndex((prevIndex) => (prevIndex + 1) % images.length);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <Box
            sx={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                zIndex: -1,
                overflow: 'hidden',
                bgcolor: 'black' // Fallback
            }}
        >
            {/* Dark Overlay for better text readability */}
            <Box
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    zIndex: 2
                }}
            />

            {images.map((img, i) => (
                <Box
                    key={i}
                    component="img"
                    src={img}
                    alt={`Background ${i + 1}`}
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        opacity: i === index ? 1 : 0,
                        transition: 'opacity 1.5s ease-in-out',
                        zIndex: 1
                    }}
                />
            ))}
        </Box>
    );
};

export default BackgroundSlideshow;
