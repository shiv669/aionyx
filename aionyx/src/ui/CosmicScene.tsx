/**
 * CosmicScene Component
 * Main 3D scene with camera, lighting, and gear rendering
 * Requirement 2.5: Dark-on-dark aesthetic with neon accents
 */

import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import type { DigitalGear } from '../types/gear';
import { GearMesh } from './GearMesh';

interface CosmicSceneProps {
  gears: DigitalGear[];
}

/**
 * CosmicScene - The main 3D visualization container
 * Sets up Three.js scene, camera, lighting, and renders all gears
 */
export function CosmicScene({ gears }: CosmicSceneProps) {
  return (
    <div style={{ width: '100%', height: '100vh', background: '#0a0a0a' }}>
      <Canvas shadows>
        {/* Camera setup */}
        <PerspectiveCamera makeDefault position={[0, 8, 12]} fov={60} />
        
        {/* Lighting - dark aesthetic with accent lights */}
        <ambientLight intensity={0.2} color="#1a1a2e" />
        
        {/* Key light - subtle blue accent */}
        <directionalLight
          position={[5, 10, 5]}
          intensity={0.8}
          color="#4a90e2"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        
        {/* Fill light - warm accent */}
        <pointLight position={[-5, 5, -5]} intensity={0.4} color="#e24a90" />
        
        {/* Rim light - neon accent */}
        <pointLight position={[0, -3, 8]} intensity={0.6} color="#00ffff" />
        
        {/* Render all gears */}
        {gears.map((gear) => (
          <GearMesh key={gear.id} gear={gear} />
        ))}
        
        {/* Camera controls */}
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          minDistance={5}
          maxDistance={30}
          maxPolarAngle={Math.PI / 2}
        />
        
        {/* Ground plane for shadows */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -2, 0]}
          receiveShadow
        >
          <planeGeometry args={[50, 50]} />
          <meshStandardMaterial
            color="#050505"
            metalness={0.9}
            roughness={0.1}
            opacity={0.5}
            transparent
          />
        </mesh>
        
        {/* Cosmic grid effect */}
        <gridHelper
          args={[30, 30, '#1a1a2e', '#0a0a0a']}
          position={[0, -1.9, 0]}
        />
      </Canvas>
    </div>
  );
}
