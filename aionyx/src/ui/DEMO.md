# Aionyx 3D Gear Visualization Demo

## What You'll See

When you run `npm run dev` and open http://localhost:5173, you'll see:

### Visual Elements

1. **Three Rotating Gears** representing different cycles:
   - **Solar Year** (Gold) - Large gear, 365.25 day period
   - **Lunar Month** (Silver) - Medium gear, 29.53 day period  
   - **Bitcoin Halving** (Orange) - Largest gear, 1460 day period

2. **Dark Cosmic Background**
   - Deep black (#0a0a0a) background
   - Subtle grid pattern for spatial reference
   - Reflective ground plane with shadows

3. **Neon Accent Lighting**
   - Blue directional key light from top-right
   - Pink fill light from left
   - Cyan rim light from behind
   - Minimal ambient lighting for dark aesthetic

4. **Gear Details**
   - Procedurally generated teeth (count scales with size)
   - Center hub with spokes
   - Metallic material with emissive glow
   - Edge highlighting with line rendering
   - Subtle idle wobble animation

5. **Interactive Controls**
   - **Left Mouse Drag**: Rotate camera around scene
   - **Right Mouse Drag**: Pan camera
   - **Mouse Wheel**: Zoom in/out
   - **Touch**: Works on mobile devices

6. **UI Overlay**
   - "AIONYX" title in top-left
   - "Cycle Forecasting Engine" subtitle
   - Active cycle count

## Technical Features Demonstrated

### Requirement 2.1: Gear Size Proportional to Period
- Bitcoin Halving (1460 days) is the largest gear
- Solar Year (365 days) is medium-sized
- Lunar Month (29 days) is the smallest
- Size scaling: `BASE_SIZE + (period * SCALE_FACTOR)`

### Requirement 2.4: Smooth Rotational Motion
- Gears rotate based on their `rotationAngle` property
- Smooth interpolation with easing for mechanical feel
- 60fps animation via React Three Fiber's `useFrame`

### Requirement 2.5: Dark Aesthetic with Neon Accents
- Dark background and minimal lighting
- Gears glow with their assigned colors
- Metallic materials with high reflectivity
- Neon-colored accent lights

### Additional Features
- **Mechanical Inertia**: Rotation uses smooth easing
- **Living Machine**: Subtle wobble when idle
- **Shadows**: Cast shadows for depth
- **Procedural Geometry**: Gears generated algorithmically

## Performance

- Runs at 60fps with 3 gears
- Optimized for up to 20 simultaneous gears
- Efficient geometry with ~500-1000 vertices per gear
- WebGL-accelerated rendering via Three.js

## Next Steps

This demo shows a static visualization. Future tasks will add:
- Time crank control to manipulate gear rotations
- Hover effects to display cycle parameters
- Alignment detection with visual effects
- Dynamic gear positioning based on relationships
- Real-time data integration via MCP modules

## Troubleshooting

If you see a blank screen:
1. Check browser console for errors
2. Ensure WebGL is supported (most modern browsers)
3. Try a different browser (Chrome, Firefox, Edge recommended)
4. Check that the dev server is running on port 5173

If performance is poor:
1. Close other browser tabs
2. Update graphics drivers
3. Reduce number of gears in App.tsx
4. Disable shadows in CosmicScene.tsx
