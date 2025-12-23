import { useGameStore } from '../store/useGameStore';

export const HUD = () => {
    const { speed, gear, score, distance, timeLeft } = useGameStore();

    // Check for mobile layout to adjust HUD position
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;

    return (
        <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            color: 'cyan',
            fontFamily: 'monospace',
            padding: '20px',
            textShadow: '0 0 5px cyan',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
        }}>
            {/* Top Section */}
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div>SCORE: {Math.floor(score)}</div>
                    <div>TIME: {timeLeft.toFixed(1)}</div>
                </div>

                {/* Mobile Layout: Meters at top */}
                {isMobile && (
                    <div style={{
                        marginTop: '10px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '1rem',
                        borderTop: '1px solid rgba(0, 255, 255, 0.3)',
                        paddingTop: '5px'
                    }}>
                        <div>SPD: {Math.floor(speed)}</div>
                        <div>GEAR: {gear}</div>
                        <div>DIST: {Math.floor(distance)}</div>
                    </div>
                )}
            </div>

            {/* Desktop Layout: Bottom Meters */}
            {!isMobile && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <div style={{ fontSize: '2rem' }}>
                        SPEED: {Math.floor(speed)} km/h
                    </div>
                    <div style={{ fontSize: '2rem' }}>
                        GEAR: {gear}
                    </div>
                    <div>
                        DIST: {Math.floor(distance)} m
                    </div>
                </div>
            )}
        </div>
    );
};
