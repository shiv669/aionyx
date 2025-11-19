/**
 * GearMesh Component
 * React Three Fiber component for rendering a single gear
 * Requirements: 2.1 (gear visualization), 2.4 (smooth animation)
 */

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { DigitalGear } from '../types/gear';
import { createGearGeometry, getDefaultGearParams } from './gearGeometry';

interface GearMeshProps {
  gear: DigitalGear;
  animated?: boolean;
  animationSpeed?: number;
}

/**
 * GearMesh - Renders a single digital gear with rotation animation
 * Requirement 2.1: Display each cycle as a digital gear
 * Requirement 2.4: Animate gear meshing with smooth rotational motion
 */
export function GearMesh({ gear, animated = true, animationSpeed = 0.5 }: GearMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const targetRotation = useRef(0);

  // Generate gear geometry based on size
  const geometry = useMemo(() => {
    const params = getDefaultGearParams(gear.size);
    return createGearGeometry(params);
  }, [gear.size]);

  // Create material with dark aesthetic and neon accents
  const material = useMemo(() => {
    const color = new THREE.Color(gear.color);
    
    return new THREE.MeshStandardMaterial({
      color: color,
      metalness: 0.8,
      roughness: 0.3,
      emissive: color,
      emissiveIntensity: 0.3,
      side: THREE.DoubleSide,
    });
  }, [gear.color]);

  // Update target rotation when gear rotation angle changes
  useEffect(() => {
    targetRotation.current = (gear.rotationAngle * Math.PI) / 180;
  }, [gear.rotationAngle]);

  // Animate rotation with smooth easing
  useFrame((state, delta) => {
    if (meshRef.current && animated) {
      // Smooth interpolation towards target rotation
      const currentRotation = meshRef.current.rotation.y;
      const diff = targetRotation.current - currentRotation;
      
      // Normalize angle difference to [-PI, PI]
      let normalizedDiff = diff;
      while (normalizedDiff > Math.PI) normalizedDiff -= Math.PI * 2;
      while (normalizedDiff < -Math.PI) normalizedDiff += Math.PI * 2;
      
      // Apply easing
      meshRef.current.rotation.y += normalizedDiff * animationSpeed * delta * 60;
      
      // Add subtle idle wobble for living machine effect
      const wobble = Math.sin(state.clock.elapsedTime * 0.5) * 0.002;
      meshRef.current.rotation.x = wobble;
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      position={[gear.position.x, gear.position.y, gear.position.z]}
      castShadow
      receiveShadow
    >
      {/* Add edge glow effect */}
      <lineSegments>
        <edgesGeometry args={[geometry, 30]} />
        <lineBasicMaterial color={gear.color} opacity={0.5} transparent />
      </lineSegments>
    </mesh>
  );
}
