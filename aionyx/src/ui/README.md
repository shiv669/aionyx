# Aionyx UI Components

This directory contains the 3D visualization components for the Aionyx cycle forecasting engine.

## Components

### CosmicScene
The main 3D scene container that sets up the Three.js environment with camera, lighting, and controls.

**Features:**
- Dark aesthetic with neon accent lighting
- Orbital camera controls (pan, zoom, rotate)
- Shadow rendering for depth
- Cosmic grid effect

**Usage:**
```tsx
import { CosmicScene } from './ui';
import type { DigitalGear } from './types/gear';

const gears: DigitalGear[] = [...];
<CosmicScene gears={gears} />
```

### GearMesh
Individual gear component that renders a single digital gear with rotation animation.

**Features:**
- Procedurally generated gear geometry
- Smooth rotation animation with easing
- Neon edge glow effect
- Metallic material with emissive properties
- Subtle idle wobble for "living machine" effect

**Props:**
- `gear: DigitalGear` - The gear data to render
- `animated?: boolean` - Enable/disable rotation animation (default: true)
- `animationSpeed?: number` - Animation speed multiplier (default: 0.5)

**Usage:**
```tsx
import { GearMesh } from './ui';

<Canvas>
  <GearMesh gear={myGear} animated={true} animationSpeed={0.5} />
</Canvas>
```

### gearGeometry
Utility functions for generating procedural gear geometry.

**Functions:**

#### `createGearGeometry(params: GearGeometryParams): THREE.BufferGeometry`
Creates a complete gear geometry with teeth, hub, and spokes.

**Parameters:**
- `radius` - Base radius of the gear
- `thickness` - Thickness of the gear body
- `teethCount` - Number of teeth around the perimeter
- `toothHeight` - Height of each tooth
- `toothWidth` - Angular width of each tooth
- `hubRadius` - Radius of the center hub
- `spokeCount` - Number of spokes connecting hub to rim

#### `getDefaultGearParams(size: number): GearGeometryParams`
Returns sensible default parameters for a gear of the given size.

## Design Principles

### Dark Aesthetic
- Background: Deep black (#0a0a0a)
- Ambient lighting: Minimal, dark blue tint
- Materials: High metalness, low roughness for reflective surfaces

### Neon Accents
- Gear colors: Bright, saturated colors from cycle definitions
- Emissive materials: Gears glow with their assigned color
- Edge highlighting: Subtle line rendering for gear outlines
- Accent lights: Blue, pink, and cyan point lights

### Mechanical Feel
- Smooth easing: Rotation animations use interpolation for mechanical inertia
- Idle motion: Subtle wobble when not actively rotating
- Shadows: Cast shadows for depth and realism
- Spokes and teeth: Detailed geometry for authentic gear appearance

## Performance

The visualization is optimized for 60fps with up to 20 simultaneous gears:
- Efficient geometry generation with minimal vertices
- Instanced rendering for repeated elements
- Smooth animation using requestAnimationFrame via React Three Fiber
- Shadow map optimization

## Requirements Satisfied

- **Requirement 2.1**: Display each cycle as a digital gear with size proportional to period
- **Requirement 2.4**: Animate gear meshing with smooth rotational motion
- **Requirement 2.5**: Dark-on-dark aesthetic with neon accents and minimal design
- **Requirement 9.1**: Mechanical inertia simulation through easing functions
- **Requirement 9.4**: Ambient motion for idle state (subtle wobble)

## Future Enhancements

- Gear meshing interactions (gears driving other gears)
- Hover effects and parameter display
- Alignment visual effects (glows, particles)
- LOD system for distant gears
- Frustum culling for off-screen gears
