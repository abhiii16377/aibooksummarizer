import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Points, PointMaterial, Preload } from '@react-three/drei';
import * as random from 'maath/random/dist/maath-random.esm';
import * as THREE from 'three';

const Stars = (props) => {
    const ref = useRef();
    const [sphere] = useMemo(() => [random.inSphere(new Float32Array(5000), { radius: 1.5 })], []);

    useFrame((state, delta) => {
        // Continuous rotation
        ref.current.rotation.x -= delta / 10;
        ref.current.rotation.y -= delta / 15;

        // Mouse interaction: Tilt based on mouse position
        const { mouse } = state;
        ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, mouse.y * 0.2, 0.1);
        ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, mouse.x * 0.2, 0.1);

        // Scroll interaction: Speed up pulses based on scroll if possible
        // (Simplified for now, can be expanded with scroll events)
    });

    return (
        <group rotation={[0, 0, Math.PI / 4]}>
            <Points ref={ref} positions={sphere} stride={3} frustumCulled {...props}>
                <PointMaterial
                    transparent
                    color="#8b5cf6"
                    size={0.003}
                    sizeAttenuation={true}
                    depthWrite={false}
                />
            </Points>
        </group>
    );
};

const Nebula = () => {
    const ref = useRef();
    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        ref.current.rotation.z = t * 0.05;
        // Subtle breathing effect
        const s = 1 + Math.sin(t * 0.5) * 0.1;
        ref.current.scale.set(s, s, s);
    });

    return (
        <mesh ref={ref} position={[0, 0, -10]}>
            <planeGeometry args={[50, 50]} />
            <meshBasicMaterial
                color="#4c1d95"
                transparent
                opacity={0.05}
                blending={THREE.AdditiveBlending}
            />
        </mesh>
    );
};

const StarfieldBackground = () => {
    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: -1,
            pointerEvents: 'none',
            background: 'radial-gradient(circle at center, #0a0a1a 0%, #000000 100%)'
        }}>
            <Canvas camera={{ position: [0, 0, 1] }}>
                <color attach="background" args={['#000000']} />
                <Stars />
                <Nebula />
                <Preload all />
            </Canvas>
        </div>
    );
};

export default StarfieldBackground;
