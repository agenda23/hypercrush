import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Group } from 'three';
import { useGameStore } from '../store/useGameStore';

export const PlayerCar = () => {
    const ref = useRef<Group>(null);
    const { position, curve } = useGameStore();

    useFrame((_, delta) => {
        if (!ref.current) return;

        // Visual Banking
        // Less exaggerated than before
        const targetRotZ = -curve * 0.5; // Reduced multiplier from 200 (error?) to 0.5 rads

        // Original code had 200, which is insanely high for radians (200 rads ~ 31 rotations). 
        // Likely meant degrees but Three uses radians.
        // 0.5 rads is ~28 degrees, reasonable max tilt.

        // Smooth interpolation
        ref.current.rotation.z += (targetRotZ - ref.current.rotation.z) * delta * 5;
    });

    return (
        <group ref={ref} position={[position * 4, 0, 2]}>
            {/* Vector Car Design */}
            {/* Body */}
            <lineSegments>
                <bufferGeometry attach="geometry">
                    <float32BufferAttribute
                        attach="attributes-position"
                        args={[
                            [
                                // Rear
                                // Rear
                                -0.8, 0, 1, 0.8, 0, 1,
                                // Sides
                                -0.8, 0, 1, -0.6, 0.5, -1,
                                0.8, 0, 1, 0.6, 0.5, -1,
                                // Front
                                -0.6, 0.5, -1, 0.6, 0.5, -1,
                                // Spoiler
                                -0.9, 0.6, 0.8, 0.9, 0.6, 0.8,
                                // Top/Cabin
                                -0.6, 0.5, -1, -0.6, 0.5, 0.8,
                                0.6, 0.5, -1, 0.6, 0.5, 0.8,
                                -0.6, 0.5, 0.8, 0.6, 0.5, 0.8,
                                // Wheels (Simple Boxes via lines)
                                // FL
                                -0.8, 0, -0.8, -0.8, 0.4, -0.8,
                                -0.6, 0, -0.8, -0.6, 0.4, -0.8,
                                -0.8, 0.4, -0.8, -0.6, 0.4, -0.8,
                                // FR
                                0.8, 0, -0.8, 0.8, 0.4, -0.8,
                                0.6, 0, -0.8, 0.6, 0.4, -0.8,
                                0.8, 0.4, -0.8, 0.6, 0.4, -0.8,
                                // RL
                                -0.9, 0, 0.8, -0.9, 0.4, 0.8,
                                -0.7, 0, 0.8, -0.7, 0.4, 0.8,
                                -0.9, 0.4, 0.8, -0.7, 0.4, 0.8,
                                // RR
                                0.9, 0, 0.8, 0.9, 0.4, 0.8,
                                0.7, 0, 0.8, 0.7, 0.4, 0.8,
                                0.9, 0.4, 0.8, 0.7, 0.4, 0.8,
                            ].flat(),
                            3
                        ]}
                    />
                </bufferGeometry>
                <lineBasicMaterial attach="material" color="cyan" linewidth={2} />
            </lineSegments>
        </group>
    );
};
