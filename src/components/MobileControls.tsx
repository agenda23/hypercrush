import { useDrag } from '@use-gesture/react';
import { useGameStore, GameState } from '../store/useGameStore';
import { useState, useEffect } from 'react';

export const MobileControls = () => {
    const { gameState, setGear, gear } = useGameStore();

    // Detect mobile by width (<= 768px) per user request
    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth <= 768);
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Helper to update store
    const { updateMobileInput } = useGameStore();

    const bindSteer = useDrag(({ movement: [x, y], down }) => {
        if (!down) {
            updateMobileInput({ left: false, right: false, throttle: false, brake: false, steer: 0 });
            return;
        }

        const updates: any = {};

        // Steering (X-axis) - Analog
        const MAX_STEER_DIST = 90;
        const rawSteer = Math.max(-1, Math.min(1, x / MAX_STEER_DIST));
        updates.steer = rawSteer;
        updates.left = rawSteer < -0.1;
        updates.right = rawSteer > 0.1;

        // Throttle/Brake (Y-axis)
        if (Math.abs(y) > 10) {
            updates.throttle = y < 0;
            updates.brake = y > 0;
        } else {
            updates.throttle = false;
            updates.brake = false;
        }

        updateMobileInput(updates);
    });

    if (gameState !== GameState.RACING) return null;
    if (!isMobile) return null;

    const vectorButtonStyle: React.CSSProperties = {
        width: '80px',
        height: '60px',
        background: 'rgba(0, 0, 0, 0.5)',
        border: '2px solid cyan',
        color: 'cyan',
        fontFamily: 'monospace',
        fontSize: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        userSelect: 'none',
        clipPath: 'polygon(10% 0, 100% 0, 100% 90%, 90% 100%, 0 100%, 0 10%)', // Retro vector shape
        textShadow: '0 0 5px cyan',
        boxShadow: '0 0 10px rgba(0, 255, 255, 0.2)'
    };

    return (
        <div style={{
            position: 'absolute',
            bottom: '20px',
            width: '100vw',
            left: 0,
            height: '200px', // Increased height for stick range
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            padding: '0 20px',
            boxSizing: 'border-box',
            zIndex: 9999,
            pointerEvents: 'none'
        }}>
            {/* Steering Stick Area */}
            <div {...bindSteer()} style={{
                width: '180px',
                height: '180px',
                background: 'rgba(0, 255, 255, 0.05)',
                border: '2px solid cyan',
                borderRadius: '50%',
                pointerEvents: 'auto',
                touchAction: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'cyan',
                userSelect: 'none',
                position: 'relative',
                marginBottom: '10px'
            }}>
                <div style={{ fontSize: '12px', marginBottom: '5px' }}>ACCEL</div>
                <div style={{ fontSize: '24px' }}>STEER</div>
                <div style={{ fontSize: '12px', marginTop: '5px' }}>BRAKE</div>

                {/* Visual Crosshair */}
                <div style={{ position: 'absolute', width: '100%', height: '1px', background: 'rgba(0,255,255,0.3)' }} />
                <div style={{ position: 'absolute', width: '1px', height: '100%', background: 'rgba(0,255,255,0.3)' }} />
            </div>

            {/* Gear Shifters */}
            <div style={{
                pointerEvents: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
                marginBottom: '20px'
            }}>
                <div
                    style={vectorButtonStyle}
                    onClick={() => setGear(Math.min(4, gear + 1))}
                >
                    GEAR+
                </div>
                <div
                    style={vectorButtonStyle}
                    onClick={() => setGear(Math.max(1, gear - 1))}
                >
                    GEAR-
                </div>
            </div>

            {/* Pause Button */}
            <button
                onClick={() => useGameStore.getState().togglePause()}
                style={{
                    position: 'fixed',
                    top: '80px', // Below HUD
                    right: '20px',
                    width: '60px',
                    height: '60px',
                    background: 'transparent',
                    border: '2px solid yellow',
                    color: 'yellow',
                    borderRadius: '50%',
                    fontSize: '14px',
                    pointerEvents: 'auto',
                    zIndex: 10001,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 10px yellow'
                }}
            >
                PAUSE
            </button>
        </div>
    );
};
