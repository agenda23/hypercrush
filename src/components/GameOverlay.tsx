import { useEffect } from 'react';
import { useGameStore, GameState } from '../store/useGameStore';

export const GameOverlay = () => {
    const { gameState, setGameState, resetGame } = useGameStore();

    // Attract Mode Logic
    useEffect(() => {
        let timer: number;

        // 1. Game Over -> Title (5s)
        if (gameState === GameState.GAME_OVER) {
            timer = setTimeout(() => {
                resetGame(); // Go to MENU
            }, 5000);
        }

        // 2. Title -> Demo (10s)
        if (gameState === GameState.MENU) {
            timer = setTimeout(() => {
                // Start Demo
                // Randomize seed? (Simulated by random initial inputs/store reset)
                setGameState(GameState.DEMO);
            }, 10000);
        }

        // 3. Demo -> Title (30s)
        if (gameState === GameState.DEMO) {
            timer = setTimeout(() => {
                resetGame(); // Back to MENU
            }, 30000);
        }

        return () => clearTimeout(timer);
    }, [gameState, resetGame, setGameState]);

    // Input Listener to Exit Demo or Toggle Pause
    useEffect(() => {
        const handleInput = (e: KeyboardEvent | MouseEvent | TouchEvent) => {
            if (gameState === GameState.DEMO) {
                resetGame();
            } else if (gameState === GameState.RACING || gameState === GameState.PAUSED) {
                if ('key' in e && e.key === 'Escape') {
                    useGameStore.getState().togglePause();
                }
            }
        };

        window.addEventListener('keydown', handleInput);
        window.addEventListener('click', (e) => gameState === GameState.DEMO && handleInput(e)); // Click only for demo exit
        window.addEventListener('touchstart', (e) => gameState === GameState.DEMO && handleInput(e));

        return () => {
            window.removeEventListener('keydown', handleInput);
            window.removeEventListener('click', (e) => gameState === GameState.DEMO && handleInput(e));
            window.removeEventListener('touchstart', (e) => gameState === GameState.DEMO && handleInput(e));
        };
    }, [gameState, resetGame]);

    if (gameState === GameState.RACING) return null;

    if (gameState === GameState.PAUSED) {
        return (
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                background: 'rgba(0,0,0,0.7)',
                color: 'cyan',
                fontFamily: 'monospace',
                zIndex: 10000 // Topmost
            }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '20px', textShadow: '0 0 10px cyan' }}>PAUSED</h1>

                <button
                    style={{
                        background: 'transparent',
                        border: '2px solid cyan',
                        color: 'cyan',
                        padding: '10px 30px',
                        fontSize: '1.5rem',
                        cursor: 'pointer',
                        marginBottom: '20px',
                        boxShadow: '0 0 10px cyan'
                    }}
                    onClick={() => useGameStore.getState().togglePause()}
                >
                    RESUME
                </button>

                <button
                    style={{
                        background: 'transparent',
                        border: '2px solid red',
                        color: 'red',
                        padding: '10px 30px',
                        fontSize: '1.5rem',
                        cursor: 'pointer',
                        boxShadow: '0 0 10px red'
                    }}
                    onClick={() => {
                        resetGame(); // Back to MENU
                    }}
                >
                    RETURN TO TITLE
                </button>
            </div>
        );
    }

    if (gameState === GameState.DEMO) {
        return (
            <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                color: 'yellow',
                fontFamily: 'monospace',
                fontSize: '4rem',
                textShadow: '0 0 20px yellow',
                animation: 'blink 1s infinite'
            }}>
                DEMO PLAY
                <style>{`
                    @keyframes blink { 0% { opacity: 1; } 50% { opacity: 0; } 100% { opacity: 1; } }
                `}</style>
            </div>
        );
    }

    return (
        <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            background: 'rgba(0,0,0,0.8)',
            color: 'cyan',
            fontFamily: 'monospace',
            textShadow: '0 0 10px cyan'
        }}>
            {gameState === GameState.MENU && (
                <>
                    <h1 style={{ fontSize: '4rem', marginBottom: '20px' }}>HYPERCRUSH</h1>
                    <p>USE ARROW KEYS TO DRIVE</p>
                    <p>KEYS 1-4 TO SHIFT GEARS</p>
                    <button
                        style={{
                            background: 'transparent',
                            border: '2px solid cyan',
                            color: 'cyan',
                            padding: '10px 30px',
                            fontSize: '1.5rem',
                            cursor: 'pointer',
                            marginTop: '30px',
                            boxShadow: '0 0 10px cyan'
                        }}
                        onClick={() => {
                            resetGame();
                            setGameState(GameState.RACING);
                        }}
                    >
                        START GAME
                    </button>
                </>
            )}

            {gameState === GameState.GAME_OVER && (
                <>
                    <h1 style={{ fontSize: '4rem', color: 'red', textShadow: '0 0 10px red' }}>CRASH!</h1>
                    <p style={{ fontSize: '2rem' }}>GAME OVER</p>
                    <button
                        style={{
                            background: 'transparent',
                            border: '2px solid cyan',
                            color: 'cyan',
                            padding: '10px 30px',
                            fontSize: '1.5rem',
                            cursor: 'pointer',
                            marginTop: '30px',
                            boxShadow: '0 0 10px cyan'
                        }}
                        onClick={() => {
                            resetGame();
                            setGameState(GameState.RACING);
                        }}
                    >
                        RETRY NOW
                    </button>
                    <button
                        style={{
                            background: 'transparent',
                            border: '2px solid red',
                            color: 'red',
                            padding: '10px 30px',
                            fontSize: '1.5rem',
                            cursor: 'pointer',
                            marginTop: '20px',
                            boxShadow: '0 0 10px red'
                        }}
                        onClick={() => {
                            resetGame(); // Back to MENU
                        }}
                    >
                        RETURN TO TITLE
                    </button>
                </>
            )}
        </div>
    );
};
