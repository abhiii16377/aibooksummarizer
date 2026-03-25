import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars, PerspectiveCamera, Float } from '@react-three/drei';
import BlackHole from './BlackHole';

const BlackHoleBackground = () => {
    // Add error handling for WebGL support
    const checkWebGLSupport = () => {
        try {
            const canvas = document.createElement('canvas');
            return !!(window.WebGLRenderingContext &&
                (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
        } catch (e) {
            return false;
        }
    };

    if (!checkWebGLSupport()) {
        console.warn('WebGL not supported, skipping 3D background');
        return <div className="black-hole-bg"><div className="vignette-overlay"></div></div>;
    }

    return (
        <div className="black-hole-bg">
            <Canvas
                shadows
                dpr={[1, 2]}
                onCreated={(state) => {
                    console.log('Canvas created successfully');
                }}
                onError={(error) => {
                    console.error('Canvas error:', error);
                }}
            >
                <PerspectiveCamera makeDefault position={[0, 0, 15]} fov={50} />
                <color attach="background" args={['#000000']} />

                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} color="#8b5cf6" />

                <Suspense fallback={null}>
                    <Stars
                        radius={100}
                        depth={50}
                        count={5000}
                        factor={4}
                        saturation={0}
                        fade
                        speed={1}
                    />

                    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
                        <BlackHole />
                    </Float>
                </Suspense>
            </Canvas>
            <div className="vignette-overlay"></div>
        </div>
    );
};

export default BlackHoleBackground;
