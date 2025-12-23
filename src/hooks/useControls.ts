import { useEffect, useState } from 'react';
import { useGameStore } from '../store/useGameStore';

export const useControls = () => {
    const [controls, setControls] = useState({
        left: false,
        right: false,
        up: false,
        down: false,
    });

    const { setGear } = useGameStore();

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            switch (e.key) {
                case 'ArrowLeft':
                case 'a':
                    setControls((c) => ({ ...c, left: true }));
                    break;
                case 'ArrowRight':
                case 'd':
                    setControls((c) => ({ ...c, right: true }));
                    break;
                case 'ArrowUp':
                case 'w':
                    setControls((c) => ({ ...c, up: true }));
                    break;
                case 'ArrowDown':
                case 's':
                    setControls((c) => ({ ...c, down: true }));
                    break;
                // Gears
                case 'q':
                case '1':
                    setGear(1); break;
                case 'e':
                case '2':
                    setGear(2); break;
                case 'r':
                case '3':
                    setGear(3); break;
                case 'f':
                case '4':
                    setGear(4); break;
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            switch (e.key) {
                case 'ArrowLeft':
                case 'a':
                    setControls((c) => ({ ...c, left: false }));
                    break;
                case 'ArrowRight':
                case 'd':
                    setControls((c) => ({ ...c, right: false }));
                    break;
                case 'ArrowUp':
                case 'w':
                    setControls((c) => ({ ...c, up: false }));
                    break;
                case 'ArrowDown':
                case 's':
                    setControls((c) => ({ ...c, down: false }));
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [setGear]);

    return controls;
};
