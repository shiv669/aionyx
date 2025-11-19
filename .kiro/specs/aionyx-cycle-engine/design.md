# Aionyx Design Document

## Overview

Aionyx is a web-based cycle forecasting engine that resurrects the computational principles of the Antikythera Mechanism—a 2000-year-old analog computer that used bronze gears to predict astronomical cycles. The system transforms this ancient gear-based computation model into a modern digital tool that combines real-world data cycles with AI-powered pattern recognition.

The core innovation is a visual "cosmic gearbox" interface where each cycle (Bitcoin halving, ENSO climate patterns, tidal cycles, etc.) is represented as an interactive digital gear. Users manipulate a time crank to explore how cycles evolve, align, and interact across different time periods. An AI insight engine analyzes these patterns to generate predictions and explanations.

The system is built for the web using TypeScript, React, and WebGL for high-performance 3D rendering. It integrates external data through MCP (Model Context Protocol) modules and provides both a historical "Ancient Mode" showcasing original Antikythera logic and a "Modern Mode" for contemporary forecasting.

## Architecture

### System Layers

```
┌─────────────────────────────────────────────────────────┐
│                    Cosmic UI Layer                       │
│  (React + Three.js/WebGL - Gear Visualization)          │
└─────────────────────────────────────────────────────────┘
                          ↕
┌─────────────────────────────────────────────────────────┐
│                 Application Layer                        │
│  - Time Crank Controller                                │
│  - Cycle Manager                                        │
│  - Alignment Detector                                   │
│  - Mode Switcher (Ancient/Modern)                       │
└─────────────────────────────────────────────────────────┘
                          ↕
┌─────────────────────────────────────────────────────────┐
│                   Gear Engine Core                       │
│  - Cycle Simulation Engine                              │
│  - Phase Calculator                                     │
│  - Forecast Combiner                                    │
│  - Alignment Analyzer                                   │
└─────────────────────────────────────────────────────────┘
                          ↕
┌─────────────────────────────────────────────────────────┐
│                  AI Insight Engine                       │
│  - Pattern Recognition                                  │
│  - Anomaly Detection                                    │
│  - Explanation Generator                                │
│  - Prediction Confidence Scorer                         │
└─────────────────────────────────────────────────────────┘
                          ↕
┌─────────────────────────────────────────────────────────┐
│                    Data Layer                            │
│  - MCP Module Manager                                   │
│  - Cycle Data Store (IndexedDB)                         │
│  - Historical Data Cache                                │
│  - Configuration Persistence                            │
└─────────────────────────────────────────────────────────┘
```

### Technology Stack

- **Frontend Framework**: React 18+ with TypeScript
- **3D Rendering**: Three.js with React Three Fiber for WebGL-based gear visualization
- **State Management**: Zustand for application state
- **Data Persistence**: IndexedDB for client-side cycle storage
- **AI Integration**: OpenAI API or Anthropic Claude for insight generation
- **MCP Integration**: Custom MCP client for external data sources
- **Animation**: Framer Motion for UI transitions, GSAP for gear animations
- **Audio**: Web Audio API for mechanical sound effects
- **Build Tool**: Vite for fast development and optimized production builds

## Components and Interfaces

### 1. Cycle Data Model

```typescript
interface Cycle {
  id: string;
  name: string;
  period: number; // in days
  phaseOffset: number; // 0-1 representing position in cycle
  influenceWeight: number; // 0-1 importance factor
  dataSource: DataSource;
  color: string; // for UI visualization
  category: CycleCategory;
  metadata: Record<string, any>;
}

type CycleCategory = 
  | 'astronomical'
  | 'financial'
  | 'climate'
  | 'biological'
  | 'energy'
  | 'custom';

interface DataSource {
  type: 'manual' | 'mcp' | 'computed';
  mcpModuleId?: string;
  manualValues?: number[];
  updateFrequency?: number; // in seconds
}
```

### 2. Gear Engine Core

```typescript
interface GearEngine {
  // Simulate all cycles at a given time
  simulate(timestamp: number): CycleState[];
  
  // Calculate phase for a single cycle at time t
  calculatePhase(cycle: Cycle, timestamp: number): number;
  
  // Detect alignments between cycles
  detectAlignments(
    cycles: Cycle[], 
    timestamp: number, 
    threshold: number
  ): Alignment[];
  
  // Combine multiple cycles into unified forecast
  combineForecast(
    cycles: Cycle[], 
    timeRange: TimeRange
  ): ForecastResult;
}

interface CycleState {
  cycleId: string;
  phase: number; // 0-1
  rotationAngle: number; // 0-360 degrees
  value: number; // normalized cycle value at this time
}

interface Alignment {
  cycleIds: string[];
  timestamp: number;
  strength: number; // 0-1 based on influence weights
  type: 'constructive' | 'destructive';
}

interface ForecastResult {
  timeRange: TimeRange;
  predictions: Prediction[];
  confidence: number;
  contributingCycles: string[];
}

interface Prediction {
  timestamp: number;
  value: number;
  confidence: number;
  explanation: string;
}
```

### 3. Time Crank Controller

```typescript
interface TimeCrankController {
  // Current time position
  currentTime: number;
  
  // Move time forward/backward
  setTime(timestamp: number): void;
  
  // Animate time movement
  animateToTime(timestamp: number, duration: number): void;
  
  // Subscribe to time changes
  onTimeChange(callback: (time: number) => void): () => void;
  
  // Playback controls
  play(speed: number): void;
  pause(): void;
  reset(): void;
}
```

### 4. Cosmic UI Renderer

```typescript
interface CosmicUIRenderer {
  // Render all gears in 3D space
  renderGears(cycles: Cycle[], states: CycleState[]): void;
  
  // Update gear rotations
  updateRotations(states: CycleState[]): void;
  
  // Highlight specific gears
  highlightGears(cycleIds: string[], effect: HighlightEffect): void;
  
  // Show alignment visual effects
  showAlignment(alignment: Alignment): void;
  
  // Camera controls
  setCameraPosition(position: Vector3): void;
  animateCamera(target: Vector3, duration: number): void;
}

type HighlightEffect = 
  | 'glow'
  | 'pulse'
  | 'particles'
  | 'outline';
```

### 5. AI Insight Engine

```typescript
interface AIInsightEngine {
  // Analyze current cycle patterns
  analyzePatterns(
    cycles: Cycle[], 
    states: CycleState[], 
    historicalData: HistoricalData
  ): Promise<Insight[]>;
  
  // Detect anomalies
  detectAnomalies(
    cycle: Cycle, 
    expectedValue: number, 
    actualValue: number
  ): Promise<Anomaly | null>;
  
  // Generate explanation for alignment
  explainAlignment(alignment: Alignment): Promise<string>;
  
  // Predict next major alignment
  predictNextAlignment(
    cycles: Cycle[], 
    currentTime: number
  ): Promise<AlignmentPrediction>;
}

interface Insight {
  type: 'pattern' | 'anomaly' | 'prediction' | 'explanation';
  title: string;
  description: string;
  confidence: number;
  relevantCycles: string[];
  timestamp: number;
}

interface Anomaly {
  cycleId: string;
  timestamp: number;
  expectedValue: number;
  actualValue: number;
  deviation: number;
  explanation: string;
}

interface AlignmentPrediction {
  alignment: Alignment;
  probability: number;
  explanation: string;
  impactAssessment: string;
}
```

### 6. MCP Module Manager

```typescript
interface MCPModuleManager {
  // Register new MCP data source
  registerModule(config: MCPModuleConfig): Promise<void>;
  
  // Fetch data from MCP module
  fetchData(moduleId: string, params: any): Promise<any>;
  
  // Subscribe to real-time updates
  subscribe(
    moduleId: string, 
    callback: (data: any) => void
  ): () => void;
  
  // List available modules
  listModules(): MCPModule[];
}

interface MCPModuleConfig {
  id: string;
  name: string;
  type: 'weather' | 'financial' | 'lunar' | 'energy' | 'custom';
  endpoint: string;
  apiKey?: string;
  updateInterval: number;
}

interface MCPModule {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'error';
  lastUpdate: number;
}
```

### 7. Mode Switcher

```typescript
interface ModeSwitcher {
  currentMode: 'ancient' | 'modern';
  
  // Switch between modes
  setMode(mode: 'ancient' | 'modern'): void;
  
  // Get cycles for current mode
  getCyclesForMode(): Cycle[];
  
  // Load ancient Antikythera cycles
  loadAncientCycles(): Cycle[];
  
  // Load user-defined modern cycles
  loadModernCycles(): Cycle[];
}
```

## Data Models

### Cycle Storage Schema

Cycles are persisted in IndexedDB with the following schema:

```typescript
interface CycleRecord {
  id: string; // Primary key
  name: string;
  period: number;
  phaseOffset: number;
  influenceWeight: number;
  dataSource: DataSource;
  color: string;
  category: CycleCategory;
  metadata: Record<string, any>;
  createdAt: number;
  updatedAt: number;
  mode: 'ancient' | 'modern';
}

// Indexes
// - mode (for filtering ancient vs modern)
// - category (for grouping)
// - createdAt (for sorting)
```

### Historical Data Cache

```typescript
interface HistoricalDataPoint {
  cycleId: string;
  timestamp: number;
  value: number;
  source: 'mcp' | 'manual' | 'computed';
}

// Stored in IndexedDB with compound index on (cycleId, timestamp)
```

### Alignment History

```typescript
interface AlignmentRecord {
  id: string;
  cycleIds: string[];
  timestamp: number;
  strength: number;
  type: 'constructive' | 'destructive';
  forecastAccuracy?: number; // Set after event passes
  notes?: string;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Cycle Creation and Persistence Round-Trip

*For any* valid cycle with period, phase offset, influence weight, and data source, creating and saving the cycle then loading it from storage should return an equivalent cycle with all parameters preserved.

**Validates: Requirements 1.1, 1.5**

### Property 2: Positive Period Validation

*For any* period value, the system should accept it if and only if it is a positive number, rejecting zero, negative, and non-numeric values.

**Validates: Requirements 1.2**

### Property 3: Data Source Type Support

*For any* cycle, the system should successfully create and operate the cycle whether its data source is manual input or an MCP module connection.

**Validates: Requirements 1.3**

### Property 4: Cycle-to-Gear Correspondence

*For any* created cycle, the system should generate exactly one corresponding digital gear representation with properties derived from the cycle parameters.

**Validates: Requirements 1.4**

### Property 5: Gear Size Proportionality

*For any* set of cycles with different periods, the rendered gear sizes should maintain proportional relationships matching their period ratios.

**Validates: Requirements 2.1**

### Property 6: Hover Interaction Response

*For any* gear in the UI, hovering over it should trigger both visual highlighting and display of the corresponding cycle parameters.

**Validates: Requirements 2.3**

### Property 7: Time Crank Reversibility

*For any* set of cycles and any time delta, moving time forward by delta then backward by delta should return all cycles to their original phase states.

**Validates: Requirements 3.1, 3.2**

### Property 8: Time Change Propagation

*For any* time change, all digital gears should update their rotation angles proportionally to their cycle periods and the time delta.

**Validates: Requirements 3.3**

### Property 9: Alignment Detection and Notification

*For any* set of cycles, when their phases align within a threshold at a specific time, the system should detect the alignment, calculate its strength based on influence weights, and trigger appropriate notifications.

**Validates: Requirements 3.5, 4.1, 4.4**

### Property 10: Alignment Forecast Generation

*For any* detected alignment, the system should compute a combined forecast that includes all aligned cycles and their weighted contributions.

**Validates: Requirements 4.3**

### Property 11: AI Insight Generation for Events

*For any* prediction event or cycle interaction, the AI Insight Panel should generate at least one insight with an explanation, confidence score, and references to the relevant cycles.

**Validates: Requirements 5.1, 5.2, 5.5**

### Property 12: Anomaly Detection and Highlighting

*For any* cycle with an actual value that deviates significantly from its expected value, the system should detect it as an anomaly and highlight it in the UI.

**Validates: Requirements 5.3**

### Property 13: MCP Data Pipeline

*For any* MCP module connection, when data is received, the system should parse it, validate the format, and update the corresponding cycle's gear parameters to reflect the new data.

**Validates: Requirements 6.1, 6.2, 6.3**

### Property 14: MCP Failure Resilience

*For any* MCP module failure, the system should log the error and preserve the last valid cycle state without corrupting or losing cycle data.

**Validates: Requirements 6.4**

### Property 15: Concurrent MCP Stream Management

*For any* set of active MCP modules updating simultaneously, the system should process all updates without data conflicts, ensuring each cycle receives its correct data.

**Validates: Requirements 6.5**

### Property 16: Mode Switching Time Preservation

*For any* time position, switching between Ancient and Modern modes should preserve the exact time value, maintaining temporal continuity.

**Validates: Requirements 7.4**

### Property 17: Multi-Cycle Forecast Weighting

*For any* set of selected cycles, the combined forecast should weight each cycle's contribution by its influence weight, with higher-weight cycles having proportionally greater impact.

**Validates: Requirements 8.1**

### Property 18: Period Normalization

*For any* set of cycles with different periods, the gear engine should normalize their time scales such that cycles interact correctly regardless of period magnitude differences.

**Validates: Requirements 8.2**

### Property 19: Phase Interference Calculation

*For any* set of cycles, the forecast should correctly identify whether their phase relationships produce constructive interference (aligned peaks) or destructive interference (opposing phases).

**Validates: Requirements 8.3**

### Property 20: Confidence Based on Data Quality

*For any* forecast result, the confidence interval should correlate with the quality of the underlying cycle data, with higher-quality data producing higher confidence scores.

**Validates: Requirements 8.4**

### Property 21: Plugin Extensibility

*For any* new cycle type, MCP module, or visualization defined through the plugin interfaces, the system should integrate it without requiring modifications to core engine code.

**Validates: Requirements 10.1, 10.2, 10.3, 10.4**

## Error Handling

### Input Validation Errors

- **Invalid Cycle Parameters**: When users provide invalid cycle parameters (negative periods, invalid phase offsets outside 0-1 range, invalid influence weights), the system should reject the input with clear error messages indicating which parameter is invalid and why.

- **Malformed MCP Data**: When MCP modules return data in unexpected formats, the system should log detailed error information, attempt graceful degradation, and notify users of the data source issue.

### Runtime Errors

- **MCP Connection Failures**: When MCP modules become unavailable or timeout, the system should:
  - Retry with exponential backoff (3 attempts)
  - Fall back to cached data if available
  - Display connection status in the UI
  - Continue operating with remaining data sources

- **Computation Errors**: When cycle calculations produce invalid results (NaN, Infinity), the system should:
  - Log the error with full context (cycle parameters, time value)
  - Skip the problematic cycle in visualizations
  - Display a warning indicator on the affected gear
  - Continue processing other cycles

- **WebGL Context Loss**: When the WebGL rendering context is lost (browser tab backgrounded, GPU issues), the system should:
  - Detect context loss events
  - Pause animations
  - Attempt context restoration
  - Fall back to 2D Canvas rendering if restoration fails

### Data Persistence Errors

- **IndexedDB Quota Exceeded**: When storage quota is exceeded, the system should:
  - Notify the user with storage usage statistics
  - Offer to delete old historical data
  - Implement LRU eviction for historical data points
  - Ensure critical cycle configurations are never evicted

- **Corrupted Storage**: When loading corrupted data from IndexedDB, the system should:
  - Attempt data recovery using schema validation
  - Fall back to default cycles if recovery fails
  - Offer to export/backup remaining valid data
  - Reset to clean state as last resort

### AI Service Errors

- **API Rate Limiting**: When AI insight API calls are rate-limited, the system should:
  - Queue insight requests with priority ordering
  - Display cached insights when available
  - Show "generating insights..." status
  - Batch multiple requests when possible

- **AI Response Errors**: When AI services return errors or invalid responses, the system should:
  - Log the error and request context
  - Display generic fallback insights based on pattern templates
  - Retry with simplified prompts
  - Continue operating without AI insights if necessary

## Testing Strategy

### Unit Testing

Unit tests will verify specific examples and edge cases for individual components:

- **Cycle validation**: Test boundary cases (zero period, negative weights, phase offset edge values)
- **Phase calculation**: Test specific time points and known cycle configurations
- **Alignment detection**: Test edge cases like near-alignments and exact alignments
- **Data parsing**: Test various MCP data formats including malformed data
- **Mode switching**: Test specific mode transitions with known cycle sets

**Framework**: Vitest for fast unit testing with TypeScript support

### Property-Based Testing

Property-based tests will verify universal properties across all inputs using randomized test data:

- **Cycle round-trip**: Generate random cycles, save/load, verify equivalence
- **Time reversibility**: Generate random time deltas, test forward/backward symmetry
- **Gear proportionality**: Generate random cycle sets, verify size relationships
- **Alignment detection**: Generate random cycle configurations, verify alignment logic
- **Forecast weighting**: Generate random weights, verify proportional influence
- **MCP data flow**: Generate random data payloads, verify pipeline integrity

**Framework**: fast-check for TypeScript property-based testing

**Configuration**: Each property test will run a minimum of 100 iterations to ensure statistical coverage of the input space.

**Tagging Convention**: Each property-based test will include a comment tag in the format:
```typescript
// Feature: aionyx-cycle-engine, Property X: [property description]
```

This ensures traceability between design properties and test implementations.

### Integration Testing

- **End-to-end cycle workflows**: Create cycle → manipulate time → verify forecast
- **MCP integration**: Test with mock MCP servers providing realistic data
- **UI interaction flows**: Test time crank → gear rotation → alignment detection
- **Mode switching workflows**: Test Ancient/Modern transitions with data preservation

**Framework**: Playwright for browser-based integration testing

### Visual Regression Testing

- **Gear rendering**: Capture screenshots of gear layouts for various cycle configurations
- **Alignment effects**: Verify visual effects appear correctly during alignments
- **Mode aesthetics**: Ensure Ancient/Modern modes maintain distinct visual styles

**Framework**: Percy or Chromatic for visual diff testing

### Performance Testing

- **Rendering performance**: Verify 60fps with up to 20 simultaneous cycles
- **Time crank responsiveness**: Measure input lag during time manipulation
- **MCP data throughput**: Test concurrent updates from multiple sources
- **Memory usage**: Monitor for memory leaks during extended sessions

**Tools**: Chrome DevTools Performance profiler, Lighthouse

## Implementation Notes

### Ancient Mode Cycles

The Ancient Mode will include historically accurate representations of the Antikythera Mechanism's known cycles:

- **Solar Year**: 365.25 day period
- **Lunar Month**: 29.53 day period (synodic month)
- **Metonic Cycle**: 19-year cycle (6940 days) for lunar phase alignment
- **Saros Cycle**: 18-year cycle (6585.32 days) for eclipse prediction
- **Callippic Cycle**: 76-year refinement of Metonic cycle

These cycles will be pre-configured with historically appropriate phase offsets based on archaeological research.

### Rendering Optimization

To achieve 60fps with multiple gears:

- Use instanced rendering for gear teeth geometry
- Implement frustum culling for off-screen gears
- Use level-of-detail (LOD) system for distant gears
- Batch draw calls by material type
- Use Web Workers for cycle calculations to keep main thread free

### AI Prompt Engineering

AI insights will be generated using structured prompts that include:

- Current cycle states and phases
- Historical alignment patterns
- Detected anomalies
- User's selected forecast timeframe
- Relevant domain context (financial, climate, etc.)

Prompts will be optimized to produce concise, actionable insights rather than verbose explanations.

### Accessibility Considerations

- Provide keyboard navigation for time crank (arrow keys, page up/down)
- Include ARIA labels for all interactive gear elements
- Offer high-contrast mode for visual impairments
- Provide text alternatives for visual alignment indicators
- Support screen reader announcements for prediction events

## Future Enhancements

### Phase 2 Features (Post-Hackathon)

- **Collaborative Forecasting**: Share cycle configurations and forecasts with other users
- **Historical Backtesting**: Test cycle predictions against historical data
- **Mobile App**: Native iOS/Android apps with touch-optimized time crank
- **Export Capabilities**: Export forecasts as PDF reports or data files
- **Advanced AI Models**: Fine-tuned models for specific domains (finance, climate)
- **Real-time Collaboration**: Multiple users manipulating the same gear system simultaneously

### Potential MCP Modules

- **Financial Data**: Crypto prices, stock markets, economic indicators
- **Climate Data**: ENSO patterns, temperature cycles, precipitation
- **Astronomical Data**: Planetary positions, solar activity, tidal data
- **Energy Data**: Solar/wind production, grid demand, price cycles
- **Biological Data**: Circadian rhythms, seasonal patterns, migration cycles
