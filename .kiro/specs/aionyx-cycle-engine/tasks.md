# Implementation Plan

- [x] 1. Project setup and core infrastructure



  - Initialize Vite + React + TypeScript project with proper configuration
  - Set up Three.js and React Three Fiber for 3D rendering
  - Configure Zustand for state management
  - Set up IndexedDB wrapper for data persistence
  - Configure Vitest and fast-check for testing
  - Create project structure: `/src/engine`, `/src/ui`, `/src/data`, `/src/ai`, `/src/types`
  - _Requirements: 10.5_

- [x] 2. Implement core cycle data model and validation





  - Create TypeScript interfaces for Cycle, DataSource, CycleCategory
  - Implement cycle validation functions (positive period, valid phase offset 0-1, valid influence weight 0-1)
  - Create cycle factory functions for creating new cycles
  - _Requirements: 1.1, 1.2_

- [x] 2.1 Write property test for positive period validation


  - **Property 2: Positive Period Validation**
  - **Validates: Requirements 1.2**

- [x] 3. Implement IndexedDB persistence layer





  - Create IndexedDB schema for CycleRecord with indexes
  - Implement CRUD operations for cycles (create, read, update, delete)
  - Add error handling for quota exceeded and corrupted storage
  - Implement LRU eviction for historical data
  - _Requirements: 1.5_

- [x] 3.1 Write property test for cycle persistence round-trip


  - **Property 1: Cycle Creation and Persistence Round-Trip**
  - **Validates: Requirements 1.1, 1.5**

- [x] 4. Build gear engine core - phase calculation









  - Implement `calculatePhase(cycle, timestamp)` function
  - Handle phase offset and period calculations
  - Ensure phase values are normalized to 0-1 range
  - Convert phase to rotation angles (0-360 degrees)
  - _Requirements: 3.1, 3.2_

- [x] 4.1 Write property test for time crank reversibility


  - **Property 7: Time Crank Reversibility**
  - **Validates: Requirements 3.1, 3.2**

- [x] 5. Implement time crank controller








  - Create TimeCrankController class with state management
  - Implement `setTime()`, `animateToTime()`, and playback controls
  - Add event subscription system for time changes
  - Integrate with Zustand store for global time state
  - _Requirements: 3.1, 3.2, 3.3_

- [x] 5.1 Write property test for time change propagation


  - **Property 8: Time Change Propagation**
  - **Validates: Requirements 3.3**

- [x] 6. Build alignment detection system










  - Implement `detectAlignments()` function with configurable threshold
  - Calculate alignment strength based on cycle influence weights
  - Classify alignments as constructive or destructive based on phase relationships
  - Create alignment notification system
  - _Requirements: 3.5, 4.1, 4.4_

- [x] 6.1 Write property test for alignment detection and notification


  - **Property 9: Alignment Detection and Notification**
  - **Validates: Requirements 3.5, 4.1, 4.4**

- [x] 7. Implement forecast combination engine





  - Create `combineForecast()` function that weights cycles by influence
  - Implement time scale normalization for different period cycles
  - Calculate phase interference (constructive vs destructive)
  - Generate confidence scores based on data quality
  - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [x] 7.1 Write property test for multi-cycle forecast weighting


  - **Property 17: Multi-Cycle Forecast Weighting**
  - **Validates: Requirements 8.1**

- [x] 7.2 Write property test for period normalization

  - **Property 18: Period Normalization**
  - **Validates: Requirements 8.2**


- [x] 7.3 Write property test for phase interference calculation

  - **Property 19: Phase Interference Calculation**
  - **Validates: Requirements 8.3**

- [x] 8. Create cycle manager component





  - Implement cycle CRUD operations in application layer
  - Connect cycle manager to IndexedDB persistence
  - Add cycle validation before persistence
  - Implement cycle search and filtering
  - _Requirements: 1.1, 1.4, 1.5_

- [x] 8.1 Write property test for cycle-to-gear correspondence


  - **Property 4: Cycle-to-Gear Correspondence**
  - **Validates: Requirements 1.4**

- [x] 9. Build an extremely good and visually working 3D gear visualization with Three.js





  - Create gear geometry generator (teeth, hub, spokes)
  - Implement gear material with dark aesthetic and neon accents
  - Set up Three.js scene, camera, and lighting
  - Create GearMesh component in React Three Fiber
  - Render single gear with rotation animation
  - _Requirements: 2.1, 2.4_

- [ ] 10. Implement gear sizing and positioning system
  - Calculate gear sizes proportional to cycle periods
  - Implement automatic gear layout algorithm for mechanical relationships
  - Add collision detection to prevent gear overlap
  - Create camera controls for pan, zoom, orbit
  - _Requirements: 2.1, 2.2_

- [ ] 10.1 Write property test for gear size proportionality
  - **Property 5: Gear Size Proportionality**
  - **Validates: Requirements 2.1**

- [ ] 11. Add gear interaction and hover effects
  - Implement raycasting for gear hover detection
  - Add highlight shader for hovered gears
  - Create parameter display panel that shows on hover
  - Add click handlers for gear selection
  - _Requirements: 2.3_

- [ ] 11.1 Write property test for hover interaction response
  - **Property 6: Hover Interaction Response**
  - **Validates: Requirements 2.3**

- [ ] 12. Connect time crank to gear rotations
  - Subscribe gear components to time changes from TimeCrankController
  - Update all gear rotations when time changes
  - Implement smooth animation with easing functions
  - Add mechanical inertia simulation
  - _Requirements: 3.3, 9.1_

- [ ] 13. Build time crank UI control
  - Create slider component for time manipulation
  - Add playback controls (play, pause, reset)
  - Implement speed control for time animation
  - Display current time value with formatting
  - Add keyboard shortcuts for time control
  - _Requirements: 3.1, 3.2, 3.4_

- [ ] 14. Implement alignment visual effects
  - Create glow effect shader for aligned gears
  - Add particle system for alignment events
  - Implement pulse animation for alignment highlights
  - Trigger effects when alignments are detected
  - _Requirements: 4.2, 9.3_

- [ ] 15. Create alignment notification system
  - Build notification UI component for alignment events
  - Display alignment strength and participating cycles
  - Show historical alignment patterns for comparison
  - Add notification queue for multiple simultaneous alignments
  - _Requirements: 3.5, 4.5_

- [ ] 16. Implement MCP module manager
  - Create MCPModuleManager class with module registration
  - Implement `fetchData()` and `subscribe()` methods
  - Add connection status tracking and error handling
  - Create retry logic with exponential backoff
  - Handle concurrent data streams without conflicts
  - _Requirements: 6.1, 6.4, 6.5_

- [ ] 16.1 Write property test for MCP data pipeline
  - **Property 13: MCP Data Pipeline**
  - **Validates: Requirements 6.1, 6.2, 6.3**

- [ ] 16.2 Write property test for MCP failure resilience
  - **Property 14: MCP Failure Resilience**
  - **Validates: Requirements 6.4**

- [ ] 16.3 Write property test for concurrent MCP stream management
  - **Property 15: Concurrent MCP Stream Management**
  - **Validates: Requirements 6.5**

- [ ] 17. Build data source integration for cycles
  - Connect cycles to MCP modules or manual input
  - Implement data parsing and validation for MCP responses
  - Update gear parameters when cycle data changes
  - Add data quality scoring for confidence calculations
  - _Requirements: 1.3, 6.2, 6.3_

- [ ] 17.1 Write property test for data source type support
  - **Property 3: Data Source Type Support**
  - **Validates: Requirements 1.3**

- [ ] 18. Implement AI insight engine integration
  - Set up OpenAI or Anthropic API client
  - Create prompt templates for pattern analysis, anomaly detection, and predictions
  - Implement `analyzePatterns()` and `detectAnomalies()` functions
  - Add insight caching to reduce API calls
  - Handle rate limiting and API errors gracefully
  - _Requirements: 5.1, 5.2, 5.3_

- [ ] 18.1 Write property test for AI insight generation
  - **Property 11: AI Insight Generation for Events**
  - **Validates: Requirements 5.1, 5.2, 5.5**

- [ ] 18.2 Write property test for anomaly detection
  - **Property 12: Anomaly Detection and Highlighting**
  - **Validates: Requirements 5.3**

- [ ] 19. Create AI insight panel UI
  - Build insight display component with title, description, confidence
  - Show relevant cycles and data sources for each insight
  - Implement insight history and filtering
  - Add loading states for AI generation
  - Display fallback insights when AI is unavailable
  - _Requirements: 5.4, 5.5_

- [ ] 20. Build ancient mode with historical cycles
  - Create predefined ancient cycles (Solar Year, Lunar Month, Metonic, Saros, Callippic)
  - Implement eclipse prediction logic
  - Add historical inscriptions and period-appropriate styling
  - Create ancient gear aesthetics (bronze materials, weathered textures)
  - _Requirements: 7.1, 7.2_

- [ ] 21. Implement mode switcher
  - Create ModeSwitcher component with Ancient/Modern toggle
  - Load appropriate cycle sets for each mode
  - Preserve time position when switching modes
  - Apply mode-specific visual styling
  - _Requirements: 7.3, 7.4, 7.5_

- [ ] 21.1 Write property test for mode switching time preservation
  - **Property 16: Mode Switching Time Preservation**
  - **Validates: Requirements 7.4**

- [ ] 22. Add audio feedback system
  - Implement Web Audio API for mechanical click sounds
  - Trigger audio on gear interactions and time crank movement
  - Add volume controls and mute option
  - Create subtle ambient sound for idle state
  - _Requirements: 9.2_

- [ ] 23. Implement ambient motion for idle state
  - Add subtle gear wobble animations when idle
  - Create slow camera drift for living machine effect
  - Implement particle effects for cosmic atmosphere
  - Ensure animations don't interfere with user interactions
  - _Requirements: 9.4_

- [ ] 24. Build cycle builder UI
  - Create form for defining custom cycles (name, period, phase, weight)
  - Add data source selector (manual vs MCP)
  - Implement cycle color picker
  - Add cycle category dropdown
  - Include form validation with error messages
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 25. Create forecast results display
  - Build forecast visualization component
  - Display predictions with timestamps and confidence intervals
  - Show contributing cycles and their weights
  - Add chart/graph for forecast timeline
  - Implement export functionality for forecast data
  - _Requirements: 8.4, 8.5_

- [ ] 25.1 Write property test for confidence based on data quality
  - **Property 20: Confidence Based on Data Quality**
  - **Validates: Requirements 8.4**

- [ ] 26. Implement plugin system architecture
  - Create plugin interface definitions for cycle types, MCP modules, visualizations
  - Build plugin registry and loader
  - Add plugin validation and sandboxing
  - Create example plugins for documentation
  - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [ ] 26.1 Write property test for plugin extensibility
  - **Property 21: Plugin Extensibility**
  - **Validates: Requirements 10.1, 10.2, 10.3, 10.4**

- [ ] 27. Optimize rendering performance
  - Implement instanced rendering for gear teeth
  - Add frustum culling for off-screen gears
  - Create LOD system for distant gears
  - Use Web Workers for cycle calculations
  - Profile and optimize to achieve 60fps with 20 cycles
  - _Requirements: 9.5_

- [ ] 28. Add accessibility features
  - Implement keyboard navigation for time crank (arrow keys, page up/down)
  - Add ARIA labels to all interactive elements
  - Create high-contrast mode option
  - Provide text alternatives for visual indicators
  - Add screen reader announcements for events
  - _Requirements: 2.3, 3.1_

- [ ] 29. Create example MCP modules
  - Build mock financial data MCP module (crypto cycles)
  - Create mock climate data MCP module (ENSO patterns)
  - Implement mock lunar/tidal data MCP module
  - Add documentation for creating custom MCP modules
  - _Requirements: 6.1, 6.2_

- [ ] 30. Build landing page and onboarding
  - Create landing page explaining Aionyx concept
  - Add interactive tutorial for first-time users
  - Implement example cycle presets (Bitcoin, Climate, Tides)
  - Create "Quick Start" guide
  - Add video demonstration embed
  - _Requirements: 1.1, 7.1_

- [ ] 31. Final integration and polish
  - Integrate all components into cohesive application
  - Add loading states and error boundaries
  - Implement responsive design for different screen sizes
  - Add dark mode toggle (though default is dark)
  - Create app logo and favicon
  - _Requirements: 2.5, 9.3_

- [ ] 32. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 33. Documentation and deployment
  - Write README with project overview and setup instructions
  - Document Kiro usage (specs, hooks, steering, MCP)
  - Create deployment configuration for Vercel/Netlify
  - Set up CI/CD pipeline
  - Prepare demo video script and recording
  - _Requirements: All_
