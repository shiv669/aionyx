/**
 * Property-based tests for cycle validation
 * Using fast-check for property-based testing
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { validatePeriod, validatePhaseOffset, validateInfluenceWeight } from './cycleValidation';

describe('Cycle Validation - Property Tests', () => {
  /**
   * Feature: aionyx-cycle-engine, Property 2: Positive Period Validation
   * Validates: Requirements 1.2
   * 
   * For any period value, the system should accept it if and only if it is a positive number,
   * rejecting zero, negative, and non-numeric values.
   */
  it('should accept only positive numbers as valid periods', () => {
    fc.assert(
      fc.property(
        fc.double({ min: Number.MIN_VALUE, max: Number.MAX_SAFE_INTEGER, noNaN: true }),
        (period) => {
          const result = validatePeriod(period);
          // Positive numbers should be valid
          expect(result.valid).toBe(true);
          expect(result.errors).toHaveLength(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject zero as an invalid period', () => {
    const result = validatePeriod(0);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Period must be positive');
  });

  it('should reject negative numbers as invalid periods', () => {
    fc.assert(
      fc.property(
        fc.double({ max: -Number.MIN_VALUE, noNaN: true }),
        (period) => {
          const result = validatePeriod(period);
          // Negative numbers should be invalid
          expect(result.valid).toBe(false);
          expect(result.errors.length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject NaN as an invalid period', () => {
    const result = validatePeriod(NaN);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Period must be a valid number');
  });

  it('should reject Infinity as an invalid period', () => {
    const result = validatePeriod(Infinity);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Period must be finite');
  });

  it('should reject -Infinity as an invalid period', () => {
    const result = validatePeriod(-Infinity);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  // Additional property tests for phase offset validation
  it('should accept phase offsets in range [0, 1]', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1, noNaN: true }),
        (phaseOffset) => {
          const result = validatePhaseOffset(phaseOffset);
          expect(result.valid).toBe(true);
          expect(result.errors).toHaveLength(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject phase offsets outside [0, 1]', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.double({ min: -1000, max: -0.0001, noNaN: true }),
          fc.double({ min: 1.0001, max: 1000, noNaN: true })
        ),
        (phaseOffset) => {
          const result = validatePhaseOffset(phaseOffset);
          expect(result.valid).toBe(false);
          expect(result.errors.length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Additional property tests for influence weight validation
  it('should accept influence weights in range [0, 1]', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1, noNaN: true }),
        (weight) => {
          const result = validateInfluenceWeight(weight);
          expect(result.valid).toBe(true);
          expect(result.errors).toHaveLength(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject influence weights outside [0, 1]', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.double({ min: -1000, max: -0.0001, noNaN: true }),
          fc.double({ min: 1.0001, max: 1000, noNaN: true })
        ),
        (weight) => {
          const result = validateInfluenceWeight(weight);
          expect(result.valid).toBe(false);
          expect(result.errors.length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });
});
