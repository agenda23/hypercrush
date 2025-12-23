import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../store/useGameStore';

const SPAWN_DISTANCE = -300;
const DESPAWN_DISTANCE = 20;
// const LANE_WIDTH = 0.5; // Unused
const CAR_WIDTH = 0.8;
const CAR_LENGTH = 2.0;

interface Enemy {
    id: number;
    x: number;
    z: number;
    speed: number;
    color: string;
}

export const Obstacles = () => {
    const { speed, position: playerX, curve, gameState } = useGameStore();
    const [enemies, setEnemies] = useState<Enemy[]>([]);
    const lastSpawnTime = useRef(0);

    useFrame((state, delta) => {
        if (gameState !== 0 && gameState !== 1) return; // Only run in MENU or RACING

        // Spawning Logic
        // Spawn rate increases with speed? Or constant flow?
        // Let's spawn randomly
        if (state.clock.elapsedTime - lastSpawnTime.current > 2.0) {
            if (Math.random() > 0.4) {
                setEnemies(prev => [
                    ...prev,
                    {
                        id: Math.random(),
                        x: (Math.random() * 2 - 1) * 1.0, // Random lane
                        z: SPAWN_DISTANCE,
                        speed: 80 + Math.random() * 40, // Random speed 80-120
                        color: Math.random() > 0.5 ? 'red' : 'yellow'
                    }
                ]);
            }
            lastSpawnTime.current = state.clock.elapsedTime;
        }

        setEnemies(prev => {
            return prev.map(enemy => {
                // Relative movement
                // If player speed > enemy speed, enemy moves closer (positive Z change)
                // If player speed < enemy speed, enemy moves away (negative Z change)
                // Wait, standard ref frame: Player is static at Z=0 (conceptually).
                // Actually in this scene, world moves towards player.
                // So enemy Z += (playerSpeed - enemySpeed) * delta

                const relativeSpeed = (speed - enemy.speed);
                const newZ = enemy.z + relativeSpeed * delta * 0.5; // Scale factor matches road/scenery

                return { ...enemy, z: newZ };
            }).filter(enemy => enemy.z < DESPAWN_DISTANCE && enemy.z > SPAWN_DISTANCE - 100);
        });

        // Collision Detection
        enemies.forEach(enemy => {
            // Player is at Z approx 2.0 (based on PlayerCar.tsx position)
            // wait, PlayerCar is at `position=[position * 4, 0, 2]`
            // So Player Z is 2.

            const playerZ = 2;
            const dz = Math.abs(enemy.z - playerZ);
            const dx = Math.abs((enemy.x * 4) - (playerX * 4)); // Scale X to match world units

            if (dz < CAR_LENGTH && dx < CAR_WIDTH) {
                console.log("CRASH!");
                // Trigger CRASHED state
                useGameStore.getState().setGameState(useGameStore.getState().gameState === 1 ? 2 : 2); // Force CRASHED (2)
                // Actually better to use the exported enum if possible, but we can't import it easily inside the callback if not modifying imports?
                // Wait, GameState IS imported in line 1? No, only useGameStore.
                // Let's assume numeric 2 for CRASHED based on store definition.
                // Better yet, just use the setGameState from the store hook if possible? 
                // Outside component we use getState(). 
                // Let's just use numeric 2 for safety or add import.
                useGameStore.getState().setGameState(2);
            }
        });
    });

    return (
        <>
            {enemies.map(enemy => (
                <EnemyCar key={enemy.id} {...enemy} curve={curve} />
            ))}
        </>
    );
};

const EnemyCar = ({ x, z, color, curve }: Enemy & { curve: number }) => {
    // Apply curvature visual offset
    const distRatio = Math.abs(z) / 300;
    const curveOffset = curve * (distRatio * distRatio) * 100;

    // Also basic lane x needs to be maintained?
    // Correct.

    return (
        <group position={[x * 4 + curveOffset, 0, z]}>
            <lineSegments>
                <bufferGeometry attach="geometry">
                    <float32BufferAttribute
                        attach="attributes-position"
                        args={[
                            [
                                -0.7, 0, 1, 0.7, 0, 1,
                                -0.7, 0, 1, -0.7, 0.4, -1,
                                0.7, 0, 1, 0.7, 0.4, -1,
                                -0.7, 0.4, -1, 0.7, 0.4, -1
                            ].flat(),
                            3
                        ]}
                    />
                </bufferGeometry>
                <lineBasicMaterial attach="material" color={color} linewidth={2} />
            </lineSegments>
        </group>
    )
}
