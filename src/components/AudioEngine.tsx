import { useEffect, useRef } from 'react';
import { useGameStore, GameState } from '../store/useGameStore';

export const AudioEngine = () => {
    const { speed, gear, gameState } = useGameStore();
    const audioCtxRef = useRef<AudioContext | null>(null);
    const oscRef = useRef<OscillatorNode | null>(null);
    const gainRef = useRef<GainNode | null>(null);
    const prevStateRef = useRef<GameState>(gameState);
    const crashBufferRef = useRef<AudioBuffer | null>(null);

    // Initialize Audio Context and Pre-load Crash Sound
    useEffect(() => {
        const initAudio = () => {
            if (audioCtxRef.current) return;
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            audioCtxRef.current = new AudioContext();

            // Engine Oscillator
            const osc = audioCtxRef.current.createOscillator();
            const gain = audioCtxRef.current.createGain();

            osc.type = 'sawtooth';
            osc.frequency.value = 50;
            gain.gain.value = 0;

            osc.connect(gain);
            gain.connect(audioCtxRef.current.destination);
            osc.start();

            oscRef.current = osc;
            gainRef.current = gain;

            // Pre-generate Crash Buffer
            const bufferSize = audioCtxRef.current.sampleRate * 2.0;
            const buffer = audioCtxRef.current.createBuffer(1, bufferSize, audioCtxRef.current.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            crashBufferRef.current = buffer;
        };

        const handleInteract = () => {
            initAudio();
            if (audioCtxRef.current?.state === 'suspended') {
                audioCtxRef.current.resume();
            }
        };

        window.addEventListener('keydown', handleInteract);
        window.addEventListener('click', handleInteract);
        window.addEventListener('touchstart', handleInteract); // Mobile touch support

        return () => {
            // Cleanup if needed
        };
    }, []);

    const playCrashSound = () => {
        if (!audioCtxRef.current || !crashBufferRef.current) return;

        const noise = audioCtxRef.current.createBufferSource();
        noise.buffer = crashBufferRef.current;

        const noiseGain = audioCtxRef.current.createGain();
        noiseGain.gain.setValueAtTime(2.0, audioCtxRef.current.currentTime); // Boosted volume
        noiseGain.gain.exponentialRampToValueAtTime(0.01, audioCtxRef.current.currentTime + 2.0); // Longer duration

        const filter = audioCtxRef.current.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, audioCtxRef.current.currentTime);
        filter.frequency.exponentialRampToValueAtTime(50, audioCtxRef.current.currentTime + 1.8);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(audioCtxRef.current.destination);

        noise.start();
    };

    // Game State Changes (Crash Trigger)
    useEffect(() => {
        // Detect transition to CRASHED
        if (prevStateRef.current === GameState.RACING && gameState === GameState.CRASHED) {
            playCrashSound();
        }
        prevStateRef.current = gameState;
    }, [gameState]);

    // Update Engine Pitch based on Speed/Gear
    useEffect(() => {
        if (!oscRef.current || !gainRef.current || !audioCtxRef.current) return;

        if (gameState !== GameState.RACING) {
            // Silence engine if not racing
            gainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.1);
            return;
        }

        // Engine changes
        gainRef.current.gain.setTargetAtTime(0.1, audioCtxRef.current.currentTime, 0.1);

        const gearMinSpeed = [0, 0, 50, 100, 180][gear] || 0;
        const gearMaxSpeed = [0, 60, 120, 200, 280][gear] || 100;

        let rpmRatio = (speed - gearMinSpeed) / (gearMaxSpeed - gearMinSpeed);
        if (rpmRatio < 0) rpmRatio = 0;
        if (rpmRatio > 1.2) rpmRatio = 1.2;

        const baseFreq = 60 + (rpmRatio * 150);

        oscRef.current.frequency.setTargetAtTime(baseFreq, audioCtxRef.current.currentTime, 0.1);

    }, [speed, gear, gameState]);

    return null;
};
