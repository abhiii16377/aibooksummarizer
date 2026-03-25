import React, { useState, useEffect } from 'react';
import { motion, useSpring, useMotionValue } from 'framer-motion';

const CustomCursor = () => {
    const [isHovered, setIsHovered] = useState(false);
    const cursorX = useMotionValue(-100);
    const cursorY = useMotionValue(-100);

    const springConfig = { damping: 25, stiffness: 400 };
    const pointX = useSpring(cursorX, springConfig);
    const pointY = useSpring(cursorY, springConfig);

    useEffect(() => {
        const moveCursor = (e) => {
            cursorX.set(e.clientX - 10);
            cursorY.set(e.clientY - 10);
        };

        const handleHover = (e) => {
            if (e.target.closest('button, a, .card, .interactive')) {
                setIsHovered(true);
            } else {
                setIsHovered(false);
            }
        };

        window.addEventListener('mousemove', moveCursor);
        window.addEventListener('mouseover', handleHover);

        return () => {
            window.removeEventListener('mousemove', moveCursor);
            window.removeEventListener('mouseover', handleHover);
        };
    }, []);

    return (
        <>
            <motion.div
                className="custom-cursor-main"
                style={{
                    translateX: pointX,
                    translateY: pointY,
                    scale: isHovered ? 2 : 1,
                }}
            />
            <motion.div
                className="custom-cursor-glow"
                style={{
                    translateX: pointX,
                    translateY: pointY,
                    scale: isHovered ? 1.5 : 1,
                }}
            />
            {/* Orbiting particles simulation in CSS */}
            <motion.div
                className="cursor-particles"
                style={{
                    translateX: pointX,
                    translateY: pointY,
                }}
            >
                <div className="particle p1"></div>
                <div className="particle p2"></div>
                <div className="particle p3"></div>
            </motion.div>
        </>
    );
};

export default CustomCursor;
