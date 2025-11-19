/**
 * Type definitions for the Gear Engine
 */

import type { Cycle, CycleState, Alignment, TimeRange, ForecastResult } from './cycle';

export interface GearEngine {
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

export interface TimeCrankController {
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
