import { create } from 'zustand';

// Enum replacement for erasableSyntaxOnly compatibility
export const GameState = {
  MENU: 0,
  RACING: 1,
  CRASHED: 2,
  GAME_OVER: 3,
  DEMO: 4,
  PAUSED: 5
} as const;

export type GameState = typeof GameState[keyof typeof GameState];

export const GEAR_MAX_SPEEDS = [0, 60, 120, 200, 280];
export const ACCELERATION_RATES = [0, 30, 20, 15, 10];
export const DRAG_RATE = 5;
export const BRAKE_RATE = 80;

export interface GameStore {
  gameState: GameState;
  speed: number;
  gear: number;
  position: number;
  score: number;
  distance: number;
  timeLeft: number;
  curve: number;
  currentTurnRate: number; // New state for smooth steering inertia

  setGameState: (state: GameState) => void;
  setSpeed: (speed: number) => void;
  setGear: (gear: number) => void;
  setPosition: (position: number) => void;
  setScore: (score: number) => void;
  setCurve: (curve: number) => void;
  resetGame: () => void;
  togglePause: () => void;

  updatePhysics: (delta: number, input: { throttle: boolean, brake: boolean, left: boolean, right: boolean, steer?: number }) => void;
  mobileInput: { throttle: boolean, brake: boolean, left: boolean, right: boolean, steer: number };
  setMobileInput: (input: { throttle: boolean, brake: boolean, left: boolean, right: boolean, steer: number }) => void;
  updateMobileInput: (updates: Partial<{ throttle: boolean, brake: boolean, left: boolean, right: boolean, steer: number }>) => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: GameState.MENU,
  speed: 0,
  gear: 1,
  position: 0,
  score: 0,
  distance: 0,
  timeLeft: 90,
  curve: 0,
  currentTurnRate: 0,
  mobileInput: { throttle: false, brake: false, left: false, right: false, steer: 0 },

  setGameState: (gameState) => set({ gameState }),
  setSpeed: (speed) => set({ speed }),
  setGear: (gear) => set({ gear }),
  setPosition: (position) => set({ position }),
  setScore: (score) => set({ score }),
  setCurve: (curve) => set({ curve }),
  setMobileInput: (input) => set({ mobileInput: input }),

  updateMobileInput: (updates: Partial<GameStore['mobileInput']>) => set((state) => ({
    mobileInput: { ...state.mobileInput, ...updates }
  })),

  resetGame: () => set({
    gameState: GameState.MENU,
    speed: 0,
    gear: 1,
    position: 0,
    score: 0,
    distance: 0,
    timeLeft: 90,
    curve: 0,
    currentTurnRate: 0,
    mobileInput: { throttle: false, brake: false, left: false, right: false, steer: 0 }
  }),

  togglePause: () => {
    const { gameState } = get();
    if (gameState === GameState.RACING) {
      set({ gameState: GameState.PAUSED });
    } else if (gameState === GameState.PAUSED) {
      set({ gameState: GameState.RACING });
    }
  },

  updatePhysics: (delta, input) => {
    const state = get();
    let { speed, gear, position, currentTurnRate } = state;

    const maxSpeed = GEAR_MAX_SPEEDS[gear] || 0;

    // Acceleration
    if (input.throttle) {
      if (speed < maxSpeed) {
        speed += ACCELERATION_RATES[gear] * delta;
      } else {
        speed -= DRAG_RATE * 2 * delta;
      }
    } else {
      speed -= DRAG_RATE * delta;
    }

    // Braking
    if (input.brake) {
      speed -= BRAKE_RATE * delta;
    }

    if (speed < 0) speed = 0;

    // Smooth Steering Logic
    // Target Rate corresponds to input (-1, 0, 1) * sensitivty
    const STEER_SENSITIVITY = 4.0;
    let targetRate = 0;

    if (input.steer !== undefined && input.steer !== 0) {
      // Analog Input (Mobile)
      // input.steer is -1 to 1
      targetRate = input.steer * STEER_SENSITIVITY;
    } else {
      // Digital Input (Keyboard)
      if (input.left) targetRate -= STEER_SENSITIVITY;
      if (input.right) targetRate += STEER_SENSITIVITY;
    }

    // Lerp current rate towards target rate
    // "Response Time": Higher is faster response
    const STEER_RESPONSE = 8.0;

    currentTurnRate += (targetRate - currentTurnRate) * STEER_RESPONSE * delta;

    let finalMove = currentTurnRate * delta;

    // Centrifugal force
    // Reduced again slightly if steering is more controllable
    finalMove -= state.curve * (speed / 100) * 1.5 * delta;

    position += finalMove;
    position = Math.max(-1.5, Math.min(1.5, position));

    set({ speed, position, distance: state.distance + speed * delta, currentTurnRate });
  }
}));
