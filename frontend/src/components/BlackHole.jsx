import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Float } from '@react-three/drei';

const BlackHole = () => {
    const horizontalDiskRef = useRef();
    const verticalDiskRef = useRef();
    const eventHorizonRef = useRef();
    const glowRef = useRef();

    // Accretion Disk Particles for both rings
    const particlesCount = 4000;
    const [positions, sizes] = useMemo(() => {
        const pos = new Float32Array(particlesCount * 3);
        const sz = new Float32Array(particlesCount);
        for (let i = 0; i < particlesCount; i++) {
            const radius = 3.5 + Math.random() * 6;
            const angle = Math.random() * Math.PI * 2;
            pos[i * 3] = Math.cos(angle) * radius;
            pos[i * 3 + 1] = (Math.random() - 0.5) * 0.2;
            pos[i * 3 + 2] = Math.sin(angle) * radius;
            sz[i] = Math.random();
        }
        return [pos, sz];
    }, []);

    useFrame((state) => {
        const { clock, mouse } = state;
        const t = clock.getElapsedTime();

        if (horizontalDiskRef.current) {
            horizontalDiskRef.current.rotation.y = t * 0.15;
        }

        if (verticalDiskRef.current) {
            verticalDiskRef.current.rotation.y = t * 0.15;
        }

        if (eventHorizonRef.current) {
            // High-frequency subtle pulse
            const s = 1 + Math.sin(t * 3) * 0.02;
            eventHorizonRef.current.scale.set(s, s, s);

            // React to mouse movement for depth effect
            eventHorizonRef.current.position.x = THREE.MathUtils.lerp(eventHorizonRef.current.position.x, mouse.x * 0.8, 0.05);
            eventHorizonRef.current.position.y = THREE.MathUtils.lerp(eventHorizonRef.current.position.y, mouse.y * 0.8, 0.05);
        }

        if (glowRef.current) {
            glowRef.current.rotation.z = t * 0.05;
        }
    });

    return (
        <group>
            {/* 1. THE SINGULARITY (Pure Black) */}
            <mesh ref={eventHorizonRef}>
                <sphereGeometry args={[2.2, 128, 128]} />
                <meshBasicMaterial color="#000000" />
            </mesh>

            {/* 2. THE PHOTON SPHERE (Intense inner glow) */}
            <mesh scale={[1.05, 1.05, 1.05]}>
                <sphereGeometry args={[2.2, 64, 64]} />
                <meshBasicMaterial
                    color="#a78bfa"
                    transparent
                    opacity={0.3}
                    side={THREE.BackSide}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>

            {/* 3. HORIZONTAL ACCRETION DISK (Gargantua Main Ring) */}
            <points ref={horizontalDiskRef}>
                <bufferGeometry>
                    <bufferAttribute
                        attach="attributes-position"
                        count={particlesCount}
                        array={positions}
                        itemSize={3}
                    />
                </bufferGeometry>
                <pointsMaterial
                    size={0.06}
                    color="#8b5cf6"
                    transparent
                    opacity={0.8}
                    blending={THREE.AdditiveBlending}
                    sizeAttenuation
                />
            </points>

            {/* 4. VERTICAL WARPED DISK (Gravitational Lensing Effect) */}
            <points ref={verticalDiskRef} rotation={[Math.PI / 2, 0, 0]}>
                <bufferGeometry>
                    <bufferAttribute
                        attach="attributes-position"
                        count={particlesCount}
                        array={positions}
                        itemSize={3}
                    />
                </bufferGeometry>
                <pointsMaterial
                    size={0.04}
                    color="#c084fc"
                    transparent
                    opacity={0.4}
                    blending={THREE.AdditiveBlending}
                    sizeAttenuation
                />
            </points>

            {/* 5. VOLUMETRIC GLOW (The corona) */}
            <mesh ref={glowRef}>
                <circleGeometry args={[12, 64]} />
                <meshBasicMaterial
                    color="#7c3aed"
                    transparent
                    opacity={0.15}
                    blending={THREE.AdditiveBlending}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* 6. LENSING LOOP (Smooth Torus for visual structure) */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[4.8, 0.12, 32, 200]} />
                <meshBasicMaterial
                    color="#a78bfa"
                    transparent
                    opacity={0.25}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>

            <mesh rotation={[0, 0, 0]}>
                <torusGeometry args={[4.8, 0.08, 32, 200]} />
                <meshBasicMaterial
                    color="#a78bfa"
                    transparent
                    opacity={0.15}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>
        </group>
    );
};

export default BlackHole;
