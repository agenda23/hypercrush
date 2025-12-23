import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { InstancedMesh, Object3D } from 'three';
import { useGameStore } from '../store/useGameStore';

const TREE_COUNT = 40;
const ROAD_WIDTH = 20; // Spread out a bit more than the actual road
const SPAWN_DISTANCE = -200;

export const Scenery = () => {
    const meshRef = useRef<InstancedMesh>(null);
    const { speed, curve } = useGameStore();

    // Store tree positions: each tree has {x, z} static relative to road flow
    // But we need to update them based on speed and reappearing

    // Actually simpler:
    // Just maintain an array of Z positions.
    // X can be static offset from center (left or right).

    const trees = useMemo(() => {
        const arr = [];
        for (let i = 0; i < TREE_COUNT; i++) {
            arr.push({
                x: (Math.random() > 0.5 ? 1 : -1) * (ROAD_WIDTH + Math.random() * 20),
                z: -Math.random() * 300,
                scale: 1 + Math.random()
            });
        }
        return arr;
    }, []);

    const dummy = useMemo(() => new Object3D(), []);

    useFrame((_, delta) => {
        if (!meshRef.current) return;

        // Move trees
        const moveAmount = (speed * delta) * 0.5;

        trees.forEach((tree, i) => {
            tree.z += moveAmount;

            // Reset if passed camera
            if (tree.z > 10) {
                tree.z = SPAWN_DISTANCE;
                // Maybe randomize X again side?
            }

            // Calculate Curve X Offset similar to Road
            const distRatio = Math.abs(tree.z) / 300; // 300 is max view approx
            const curveOffset = curve * (distRatio * distRatio) * 100;

            dummy.position.set(tree.x + curveOffset, 1 * tree.scale, tree.z);
            dummy.scale.set(tree.scale, tree.scale, tree.scale);
            dummy.updateMatrix();
            meshRef.current!.setMatrixAt(i, dummy.matrix);
        });

        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, TREE_COUNT]}>
            {/* Simple Tree Shape: Cone */}
            <coneGeometry args={[1, 4, 4]} />
            <meshBasicMaterial color="green" wireframe />
        </instancedMesh>
    );
};
