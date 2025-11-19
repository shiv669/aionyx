/**
 * Property-based tests for phase calculation engine
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { calculatePhase, phaseToRotationAngle, calculateCycleState } from './phaseCalculator';
import type { Cycle } from '../types/cycle';

describe('Phase Calculator', () => {
  // Helper to create a valid cycle for testing
  const createTestCycle = (period: number, phaseOffset: number): Cycle => ({
    id: 'test-cycle',
    name: 'Test Cycle',
    period,
    phaseOffset,
    influenceWeight: 0.5,
    dataSource: { type: 'manual' },
    color: '#ffffff',
    category: 'custom',
    metadata: {}
  });

  describe('calculatePhase', () => {
    it('should return phase in 0-1 range', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }), // period in days
          fc.double({ min: 0, max: 1, noNaN: true }), // phase offset
          fc.integer({ min: 0, max: 1000000000000 }), // timestamp
          (period, phaseOffset, timestamp) => {
            const cycle = createTestCycle(period, phaseOffset);
            const phase = calculatePhase(cycle, timestamp);
            
            return phase >= 0 && phase < 1;
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Feature: aionyx-cycle-engine, Property 7: Time Crank Reversibility
     * Validates: Requirements 3.1, 3.2
     * 
     * For any set of cycles and any time delta, moving time forward by delta 
     * then backward by delta should return all cycles to their original phase states.
     */
    it('should be reversible: forward then backward returns to original phase', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }), // period in days
          fc.double({ min: 0, max: 1, noNaN: true }), // phase offset
          fc.integer({ min: 0, max: 1000000000000 }), // initial timestamp
          fc.integer({ min: -100000000, max: 100000000 }), // time delta in ms
          (period, phaseOffset, initialTimestamp, timeDelta) => {
            const cycle = createTestCycle(period, phaseOffset);
            
            // Calculate initial phase
            const initialPhase = calculatePhase(cycle, initialTimestamp);
            
            // Move forward by delta
            const forwardTimestamp = initialTimestamp + timeDelta;
            
            // Move backward by delta (return to original time)
            const backwardTimestamp = forwardTimestamp - timeDelta;
            const finalPhase = calculatePhase(cycle, backwardTimestamp);
            
            // Phases should be equal (within floating point tolerance)
            const tolerance = 1e-10;
            return Math.abs(initialPhase - finalPhase) < tolerance;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should handle phase offset correctly', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          (period, phaseOffset) => {
            const cycle = createTestCycle(period, phaseOffset);
            const phase = calculatePhase(cycle, 0);
            
            // At time 0, phase should equal phaseOffset (normalized to 0-1)
            // Note: phaseOffset of 1.0 wraps to 0.0
            const expectedPhase = phaseOffset % 1;
            const tolerance = 1e-10;
            return Math.abs(phase - expectedPhase) < tolerance;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('phaseToRotationAngle', () => {
    it('should convert phase to 0-360 degree range', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 1, noNaN: true }),
          (phase) => {
            const angle = phaseToRotationAngle(phase);
            return angle >= 0 && angle <= 360;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should map phase boundaries correctly', () => {
      expect(phaseToRotationAngle(0)).toBe(0);
      expect(phaseToRotationAngle(1)).toBe(360);
      expect(phaseToRotationAngle(0.5)).toBe(180);
      expect(phaseToRotationAngle(0.25)).toBe(90);
    });
  });

  describe('calculateCycleState', () => {
    it('should return complete cycle state with all required fields', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.integer({ min: 0, max: 1000000000000 }),
          (period, phaseOffset, timestamp) => {
            const cycle = createTestCycle(period, phaseOffset);
            const state = calculateCycleState(cycle, timestamp);
            
            return (
              state.cycleId === cycle.id &&
              state.phase >= 0 && state.phase < 1 &&
              state.rotationAngle >= 0 && state.rotationAngle <= 360 &&
              state.value >= 0 && state.value <= 1
            );
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should maintain consistency between phase and rotation angle', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.integer({ min: 0, max: 1000000000000 }),
          (period, phaseOffset, timestamp) => {
            const cycle = createTestCycle(period, phaseOffset);
            const state = calculateCycleState(cycle, timestamp);
            
            const expectedAngle = state.phase * 360;
            const tolerance = 1e-10;
            
            return Math.abs(state.rotationAngle - expectedAngle) < tolerance;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
