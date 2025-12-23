import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore, GameState } from '../store/useGameStore';
import { BufferGeometry, BufferAttribute } from 'three';

export const Explosion = () => {
    const { gameState, position } = useGameStore();

    // Create random lines
    const count = 60;
    const geometry = useMemo(() => {
        const geo = new BufferGeometry();
        const positions = new Float32Array(count * 6); // 2 points per line * 3 coords
        const velocities: number[] = [];

        for (let i = 0; i < count; i++) {
            // Random start positions (clumped center)
            const x = (Math.random() - 0.5) * 0.5;
            const y = (Math.random() - 0.5) * 0.5;
            const z = (Math.random() - 0.5) * 0.5;

            // Two points for a short line segment
            positions[i * 6 + 0] = x;
            positions[i * 6 + 1] = y;
            positions[i * 6 + 2] = z;

            positions[i * 6 + 3] = x + (Math.random() - 0.5) * 0.2;
            positions[i * 6 + 4] = y + (Math.random() - 0.5) * 0.2;
            positions[i * 6 + 5] = z + (Math.random() - 0.5) * 0.2;

            // Explosive Velocity
            velocities.push(
                (Math.random() - 0.5) * 15, // X
                (Math.random() - 0.5) * 15 + 5, // Y (bias up)
                (Math.random() - 0.5) * 15  // Z
            );
        }
        geo.setAttribute('position', new BufferAttribute(positions, 3));
        return { geo, velocities };
    }, []);

    useFrame((_, delta) => {
        if (gameState !== GameState.CRASHED) return;

        const positions = geometry.geo.attributes.position.array as Float32Array;

        for (let i = 0; i < count; i++) {
            const vx = geometry.velocities[i * 3];
            const vy = geometry.velocities[i * 3 + 1];
            const vz = geometry.velocities[i * 3 + 2];

            // Apply gravity?
            // vy -= 9.8 * delta; 

            // Move both points of the line
            positions[i * 6 + 0] += vx * delta;
            positions[i * 6 + 1] += vy * delta;
            positions[i * 6 + 2] += vz * delta;

            positions[i * 6 + 3] += vx * delta;
            positions[i * 6 + 4] += vy * delta;
            positions[i * 6 + 5] += vz * delta;
        }
        geometry.geo.attributes.position.needsUpdate = true;
    });

    if (gameState !== GameState.CRASHED) return null;

    return (
        <group position={[position * 4, 0, 2]}>
            <lineSegments geometry={geometry.geo}>
                <lineBasicMaterial color="red" linewidth={2} />
            </lineSegments>
        </group>
    );
};
