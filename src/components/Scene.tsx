import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Road } from './Road';
import { PlayerCar } from './PlayerCar';
import { Scenery } from './Scenery';
import { Obstacles } from './Obstacles';
import { Sky } from './Sky';
import { Explosion } from './Explosion';
import { useGameStore, GameState } from '../store/useGameStore';
import { useControls } from '../hooks/useControls';

// Curve Definition
const TRACK_DATA = [
    { duration: 5, value: 0 },
    { duration: 4, value: 0.5 }, // Right curve
    { duration: 2, value: 0 },
    { duration: 4, value: -0.3 }, // Left curve
    { duration: 5, value: 0 },
    { duration: 3, value: 0.8 }, // Sharp Right
    { duration: 3, value: -0.8 }, // Sharp Left
];

export const Scene = () => {
    const { updatePhysics, setCurve, gameState, setGameState } = useGameStore();
    const controls = useControls();
    const timeRef = useRef(0);
    const trackIndexRef = useRef(0);
    const segmentTimeRef = useRef(0);
    const currentCurveRef = useRef(0);

    // Handle Crash Delay
    useEffect(() => {
        if (gameState === GameState.CRASHED) {
            const timer = setTimeout(() => {
                setGameState(GameState.GAME_OVER);
            }, 1500); // 1.5 seconds delay for explosion
            return () => clearTimeout(timer);
        }
    }, [gameState, setGameState]);

    useFrame((state, delta) => {
        // Camera Shake Logic
        if (gameState === GameState.CRASHED) {
            const transform = Math.sin(state.clock.elapsedTime * 50) * 0.2; // Fast shake
            state.camera.position.x = transform;
            // Note: This overrides default camera pos, but since we are crashed, it's fine.
            // We should verify if MobileControls resets it?
        } else {
            state.camera.position.x = 0; // Reset
        }

        // Skip updating physics/track if crashed or game over or PAUSED
        if (gameState !== GameState.RACING && gameState !== GameState.DEMO) {
            // But allow explosion animation to run (it runs in its own component)
            // If PAUSED, we might want to freeze everything including timeRef?
            // For now, simple return freezes physics updates.
            return;
        }

        timeRef.current += delta;
        segmentTimeRef.current += delta;

        // Track Logic
        const segment = TRACK_DATA[trackIndexRef.current];
        if (segmentTimeRef.current > segment.duration) {
            segmentTimeRef.current = 0;
            trackIndexRef.current = (trackIndexRef.current + 1) % TRACK_DATA.length;
        }

        // Smooth curve transition
        const targetCurve = TRACK_DATA[trackIndexRef.current].value;
        const lerpSpeed = 1.0;

        // Simple Lerp
        currentCurveRef.current += (targetCurve - currentCurveRef.current) * lerpSpeed * delta;
        setCurve(currentCurveRef.current);

        // Physics Loop
        const isDemo = gameState === GameState.DEMO;

        let demoInput = { throttle: false, brake: false, left: false, right: false };

        if (isDemo) {
            // Simple AI:
            // 1. Always throttle
            demoInput.throttle = true;

            // 2. Keep Center Logic
            const currentPos = useGameStore.getState().position;

            // Steer opposite to position to visually center
            // Add a small deadzone to prevent jitter
            if (currentPos > 0.1) demoInput.left = true;
            if (currentPos < -0.1) demoInput.right = true;

            // Note: Road curve automatically applies centrifugal force pushing us outwards.
            // By steering towards center (0), we fight the curve naturally.

            // Auto-shift gears?
            if (useGameStore.getState().speed > 50 && useGameStore.getState().gear < 4) {
                useGameStore.getState().setGear(4); // Instant max gear for speed
            }
        }

        // Merge inputs: Keyboard OR Mobile
        // But first, get mobile input from store
        const mobileInput = useGameStore.getState().mobileInput;

        updatePhysics(delta, isDemo ? demoInput : {
            throttle: controls.up || mobileInput.throttle,
            brake: controls.down || mobileInput.brake,
            left: controls.left || mobileInput.left,
            right: controls.right || mobileInput.right,
            steer: mobileInput.steer // Pass analog value
        });
    });

    return (
        <>
            <Sky />
            <Road />
            <Scenery />
            <Obstacles />
            {gameState !== GameState.CRASHED && gameState !== GameState.GAME_OVER && <PlayerCar />}
            <Explosion />
            {/* Retro grid for ground reference */}
            <gridHelper args={[100, 20, 0x004400, 0x000000]} position={[0, -0.1, 0]} />
        </>
    );
};
