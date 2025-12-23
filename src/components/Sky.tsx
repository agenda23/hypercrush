import { useFrame } from '@react-three/fiber';
import { useRef, useMemo } from 'react';
import { Points, AdditiveBlending } from 'three';
import { useGameStore } from '../store/useGameStore';

export const Sky = () => {
    const ref = useRef<Points>(null);
    const { curve } = useGameStore();

    const count = 500;
    const positions = useMemo(() => {
        const pos = new Float32Array(count * 3);
        const radius = 100;
        for (let i = 0; i < count; i++) {
            // Random sphere (or hemisphere) distribution
            const r = radius * (0.5 + Math.random() * 0.5); // distant
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);

            let y = Math.abs(r * Math.cos(phi));
            // Simply clamp y or retry?
            // Let's just allow all, but push up if too low
            // Or just mirror if y < 5

            // To ensure no 0,0,0 points, we must set every i

            pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            pos[i * 3 + 1] = y < 5 ? 5 : y; // Force minimum height
            pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        }
        return pos;
    }, []);

    useFrame((_, delta) => {
        if (!ref.current) return;

        // Rotate sky based on curve (steering)
        // If curving right, stars move left
        ref.current.rotation.y += curve * delta * 0.2;

        // Maybe slight wobble? No, user hated wobble.

        // No forward movement for distant stars, they are infinite distance effectively.
    });

    return (
        <points ref={ref}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            </bufferGeometry>
            <pointsMaterial
                size={0.5}
                color="white"
                transparent
                opacity={0.8}
                blending={AdditiveBlending}
                sizeAttenuation={true}
            />
        </points>
    );
};
