/**
 * Gear Generator - Converts cycles to digital gear representations
 * Requirement 1.4: Generate corresponding digital gear for each cycle
 */

import type { Cycle } from '../types/cycle';
import type { DigitalGear } from '../types/gear';

/**
 * Base size for gear scaling
 */
const BASE_GEAR_SIZE = 1.0;
const SIZE_SCALE_FACTOR = 0.1;

/**
 * Generate a digital gear from a cycle
 * Requirement 1.4: Each cycle generates exactly one corresponding gear
 */
export function generateGearFromCycle(
  cycle: Cycle,
  position: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 }
): DigitalGear {
  return {
    id: `gear-${cycle.id}`,
    cycleId: cycle.id,
    size: calculateGearSize(cycle.period),
    color: cycle.color,
    rotationAngle: cycle.phaseOffset * 360,
    position,
    metadata: {
      cycleName: cycle.name,
      period: cycle.period,
      category: cycle.category,
    },
  };
}

/**
 * Calculate gear size proportional to cycle period
 * Requirement 2.1: Gear size proportional to period
 */
function calculateGearSize(period: number): number {
  return BASE_GEAR_SIZE + (period * SIZE_SCALE_FACTOR);
}

/**
 * Generate gears for multiple cycles
 */
export function generateGearsFromCycles(cycles: Cycle[]): DigitalGear[] {
  return cycles.map((cycle, index) => {
    const angle = (index / cycles.length) * 2 * Math.PI;
    const radius = 5;
    const position = {
      x: Math.cos(angle) * radius,
      y: 0,
      z: Math.sin(angle) * radius,
    };
    return generateGearFromCycle(cycle, position);
  });
}
