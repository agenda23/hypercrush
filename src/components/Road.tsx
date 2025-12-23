import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { LineSegments, Float32BufferAttribute } from 'three';
import { useGameStore } from '../store/useGameStore';

const SEGMENTS = 60; // More segments for smoother curves
const SEGMENT_LENGTH = 5;
const ROAD_WIDTH = 10;
const VIEW_DISTANCE = SEGMENTS * SEGMENT_LENGTH;

export const Road = () => {
    const lineRef = useRef<LineSegments>(null);
    const offsetRef = useRef(0);
    const { speed, curve } = useGameStore();

    // Initial geometry data
    const { positions, indices } = useMemo(() => {
        const pos = [];
        const idx = [];

        // Horizontal lines (segments)
        for (let i = 0; i < SEGMENTS; i++) {
            const z = -i * SEGMENT_LENGTH;
            // Left point
            pos.push(-ROAD_WIDTH / 2, 0, z);
            // Right point
            pos.push(ROAD_WIDTH / 2, 0, z);

            idx.push(i * 2, i * 2 + 1);
        }

        // Center line (dashed)
        // We can add more lines here if needed, but keeping it simple for now

        return {
            positions: new Float32BufferAttribute(pos, 3),
            indices: idx
        };
    }, []);

    useFrame((_, delta) => {
        if (!lineRef.current) return;

        // Move road texture based on speed
        const moveAmount = (speed * delta) * 0.5;
        offsetRef.current += moveAmount;

        const posAttr = lineRef.current.geometry.attributes.position;

        for (let i = 0; i < SEGMENTS; i++) {
            // Calculate base Z position (scrolling)
            const baseZ = -i * SEGMENT_LENGTH;
            let finalZ = baseZ + (offsetRef.current % VIEW_DISTANCE);

            if (finalZ > 0) {
                finalZ -= VIEW_DISTANCE;
            }

            // Calculate ratio (0 = at camera, 1 = max view distance)
            // Actually finalZ is negative, so let's map it.
            // finalZ goes from 0 to -300
            const distRatio = Math.abs(finalZ) / VIEW_DISTANCE;

            // Apply curvature
            // x = curve * distRatio^2
            const xOffset = curve * (distRatio * distRatio) * 100;

            // Update positions
            // Left point
            posAttr.setXYZ(i * 2, (-ROAD_WIDTH / 2) + xOffset, 0, finalZ);
            // Right point
            posAttr.setXYZ(i * 2 + 1, (ROAD_WIDTH / 2) + xOffset, 0, finalZ);
        }

        posAttr.needsUpdate = true;
    });

    return (
        <lineSegments ref={lineRef}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[positions.array, 3]} />
                <bufferAttribute attach="index" args={[new Uint16Array(indices), 1]} />
            </bufferGeometry>
            <lineBasicMaterial color="#ff00ff" linewidth={2} />
        </lineSegments>
    );
};
