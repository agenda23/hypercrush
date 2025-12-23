import { Canvas } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei'
import { Suspense } from 'react'
import { Scene } from './components/Scene'
import { HUD } from './components/HUD'
import { GameOverlay } from './components/GameOverlay'
import { AudioEngine } from './components/AudioEngine'
import { Effects } from './components/Effects'
import { MobileControls } from './components/MobileControls'

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: 'black', position: 'relative' }}>
      <Canvas>
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[0, 2, 6]} rotation={[0, 0, 0]} />
          <Scene />
          <Effects />
        </Suspense>
      </Canvas>
      <HUD />
      <GameOverlay />
      <MobileControls />
      <AudioEngine />
      {/* 
          Wait, MobileControls has UI DOM elements AND a PhysicsBridge that uses useFrame. 
          So it MUST be inside Canvas. But DOM elements inside Canvas? 
          Use <Html> from drei? Or split it?
          
          Better: Split MobileControls into UI part (outside) and Logic part (inside).
          Or use <Html fullscreen> 
      */}
    </div>
  )
}

export default App
