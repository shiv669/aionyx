/**
 * Phase calculation engine for Aionyx cycles
 * Implements core gear engine phase computation logic
 */

import type { Cycle, CycleState } from '../types/cycle';

/**
 * Calculate the phase of a cycle at a given timestamp
 * 
 * @param cycle - The cycle to calculate phase for
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Phase value normalized to 0-1 range
 * 
 * Requirements: 3.1, 3.2
 */
export function calculatePhase(cycle: Cycle, timestamp: number): number {
  // Convert timestamp from milliseconds to days
  const timeInDays = timestamp / (1000 * 60 * 60 * 24);
  
  // Calculate raw phase: (time / period) gives number of complete cycles
  // Taking modulo 1 gives us the fractional part (position within current cycle)
  const rawPhase = (timeInDays / cycle.period) % 1;
  
  // Add phase offset and normalize to 0-1 range
  const phaseWithOffset = (rawPhase + cycle.phaseOffset) % 1;
  
  // Ensure phase is always positive (handle negative modulo results)
  return phaseWithOffset < 0 ? phaseWithOffset + 1 : phaseWithOffset;
}

/**
 * Convert phase (0-1) to rotation angle (0-360 degrees)
 * 
 * @param phase - Phase value in 0-1 range
 * @returns Rotation angle in degrees (0-360)
 */
export function phaseToRotationAngle(phase: number): number {
  return phase * 360;
}

/**
 * Calculate the complete cycle state at a given timestamp
 * 
 * @param cycle - The cycle to calculate state for
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Complete cycle state including phase, rotation, and value
 */
export function calculateCycleState(cycle: Cycle, timestamp: number): CycleState {
  const phase = calculatePhase(cycle, timestamp);
  const rotationAngle = phaseToRotationAngle(phase);
  
  // Calculate normalized value using sine wave (0-1 range)
  // This represents the cycle's current "strength" or position
  const value = (Math.sin(phase * 2 * Math.PI) + 1) / 2;
  
  return {
    cycleId: cycle.id,
    phase,
    rotationAngle,
    value
  };
}
