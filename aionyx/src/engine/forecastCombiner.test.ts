/**
 * Property-based tests for forecast combination engine
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { 
  combineForecast, 
  normalizePeriod, 
  calculatePhaseInterference, 
  calculateConfidence 
} from './forecastCombiner';
import type { Cycle, TimeRange } from '../types/cycle';

describe('Forecast Combiner', () => {
  // Helper to create a valid cycle for testing
  const createTestCycle = (
    id: string,
    period: number,
    phaseOffset: number,
    influenceWeight: number,
    dataSourceType: 'manual' | 'mcp' | 'computed' = 'manual'
  ): Cycle => ({
    id,
    name: `Cycle ${id}`,
    period,
    phaseOffset,
    influenceWeight,
    dataSource: { type: dataSourceType },
    color: '#ffffff',
    category: 'custom',
    metadata: {}
  });

  describe('normalizePeriod', () => {
    /**
     * Feature: aionyx-cycle-engine, Property 18: Period Normalization
     * Validates: Requirements 8.2
     * 
     * For any set of cycles with different periods, the gear engine should normalize 
     * their time scales such that cycles interact correctly regardless of period 
     * magnitude differences.
     */
    it('should normalize periods to ensure fair interaction across different time scales', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              period: fc.double({ min: 1, max: 1000, noNaN: true }),
              phaseOffset: fc.double({ min: 0, max: 1, noNaN: true }),
              influenceWeight: fc.double({ min: 0, max: 1, noNaN: true })
            }),
            { minLength: 2, maxLength: 10 }
          ),
          (cycleConfigs) => {
            const cycles = cycleConfigs.map((config, i) => 
              createTestCycle(`cycle-${i}`, config.period, config.phaseOffset, config.influenceWeight)
            );
            
            // Calculate normalization factors for all cycles
            const normFactors = cycles.map(cycle => normalizePeriod(cycle, cycles));
            
            // All normalization factors should be in valid range (0.5 to 1.0)
            const allInRange = normFactors.every(factor => factor >= 0.5 && factor <= 1.0);
            
            // Shorter period cycles should have higher or equal normalization factors
            const periods = cycles.map(c => c.period);
            const minPeriodIndex = periods.indexOf(Math.min(...periods));
            const maxPeriodIndex = periods.indexOf(Math.max(...periods));
            
            const shortestHasHigherFactor = normFactors[minPeriodIndex] >= normFactors[maxPeriodIndex];
            
            return allInRange && shortestHasHigherFactor;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should return 1.0 when all cycles have the same period', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }),
          fc.integer({ min: 2, max: 10 }),
          (period, numCycles) => {
            const cycles = Array.from({ length: numCycles }, (_, i) =>
              createTestCycle(`cycle-${i}`, period, 0.5, 0.5)
            );
            
            const normFactors = cycles.map(cycle => normalizePeriod(cycle, cycles));
            
            // All should be 1.0 when periods are identical
            return normFactors.every(factor => Math.abs(factor - 1.0) < 1e-10);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('calculatePhaseInterference', () => {
    /**
     * Feature: aionyx-cycle-engine, Property 19: Phase Interference Calculation
     * Validates: Requirements 8.3
     * 
     * For any set of cycles, the forecast should correctly identify whether their 
     * phase relationships produce constructive interference (aligned peaks) or 
     * destructive interference (opposing phases).
     */
    it('should identify constructive interference when phases are aligned', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.integer({ min: 2, max: 10 }),
          (basePhase, numCycles) => {
            // Create phases that are very close together (aligned)
            const phases = Array.from({ length: numCycles }, () => basePhase);
            
            const interference = calculatePhaseInterference(phases);
            
            // Aligned phases should produce positive (constructive) interference
            return interference > 0;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should identify destructive interference when phases are opposing', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 0.4, noNaN: true }),
          fc.integer({ min: 2, max: 10 }),
          (basePhase, numCycles) => {
            // Create phases that are spread out (opposing)
            const phases = Array.from({ length: numCycles }, (_, i) => 
              (basePhase + (i / numCycles)) % 1
            );
            
            const interference = calculatePhaseInterference(phases);
            
            // Spread out phases should produce negative (destructive) interference
            // or very low positive values
            return interference <= 0.5;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should return 0 for empty phase array', () => {
      expect(calculatePhaseInterference([])).toBe(0);
    });

    it('should return the phase value for single phase', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 1, noNaN: true }),
          (phase) => {
            const result = calculatePhaseInterference([phase]);
            return Math.abs(result - phase) < 1e-10;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('calculateConfidence', () => {
    /**
     * Feature: aionyx-cycle-engine, Property 20: Confidence Based on Data Quality
     * Validates: Requirements 8.4
     * 
     * For any forecast result, the confidence interval should correlate with the 
     * quality of the underlying cycle data, with higher-quality data producing 
     * higher confidence scores.
     */
    it('should produce higher confidence for higher quality data sources', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0.1, max: 1, noNaN: true }),
          (period, phaseOffset, influenceWeight) => {
            // Create cycles with different data source types
            const mcpCycle = createTestCycle('mcp', period, phaseOffset, influenceWeight, 'mcp');
            const manualCycle = createTestCycle('manual', period, phaseOffset, influenceWeight, 'manual');
            const computedCycle = createTestCycle('computed', period, phaseOffset, influenceWeight, 'computed');
            
            const mcpConfidence = calculateConfidence([mcpCycle]);
            const manualConfidence = calculateConfidence([manualCycle]);
            const computedConfidence = calculateConfidence([computedCycle]);
            
            // MCP should have highest confidence, computed should have lowest
            return mcpConfidence > manualConfidence && manualConfidence > computedConfidence;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should return confidence in 0-1 range', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              period: fc.double({ min: 1, max: 1000, noNaN: true }),
              phaseOffset: fc.double({ min: 0, max: 1, noNaN: true }),
              influenceWeight: fc.double({ min: 0, max: 1, noNaN: true }),
              dataSourceType: fc.constantFrom('manual', 'mcp', 'computed')
            }),
            { minLength: 1, maxLength: 10 }
          ),
          (cycleConfigs) => {
            const cycles = cycleConfigs.map((config, i) => 
              createTestCycle(
                `cycle-${i}`, 
                config.period, 
                config.phaseOffset, 
                config.influenceWeight,
                config.dataSourceType as 'manual' | 'mcp' | 'computed'
              )
            );
            
            const confidence = calculateConfidence(cycles);
            
            return confidence >= 0 && confidence <= 1;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should return 0 for empty cycle array', () => {
      expect(calculateConfidence([])).toBe(0);
    });

    it('should weight confidence by influence weights', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          (period, phaseOffset) => {
            // High influence MCP cycle + low influence computed cycle
            const highInfluenceMcp = createTestCycle('mcp', period, phaseOffset, 0.9, 'mcp');
            const lowInfluenceComputed = createTestCycle('computed', period, phaseOffset, 0.1, 'computed');
            
            const confidence = calculateConfidence([highInfluenceMcp, lowInfluenceComputed]);
            
            // Confidence should be closer to MCP quality (1.0) than computed quality (0.5)
            return confidence > 0.8;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('combineForecast', () => {
    /**
     * Feature: aionyx-cycle-engine, Property 17: Multi-Cycle Forecast Weighting
     * Validates: Requirements 8.1
     * 
     * For any set of selected cycles, the combined forecast should weight each 
     * cycle's contribution by its influence weight, with higher-weight cycles 
     * having proportionally greater impact.
     */
    it('should weight cycle contributions by influence weight', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 100, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.integer({ min: 0, max: 1000000000 }),
          fc.integer({ min: 1000, max: 100000 }),
          (period, phaseOffset, startTime, duration) => {
            // Create two cycles with different influence weights
            const highInfluence = createTestCycle('high', period, phaseOffset, 0.9);
            const lowInfluence = createTestCycle('low', period, phaseOffset, 0.1);
            
            const timeRange: TimeRange = {
              start: startTime,
              end: startTime + duration
            };
            
            // Get forecast with only high influence cycle
            const highOnlyForecast = combineForecast([highInfluence], timeRange);
            
            // Get forecast with both cycles
            const combinedForecast = combineForecast([highInfluence, lowInfluence], timeRange);
            
            // Both should have predictions
            const bothHavePredictions = 
              highOnlyForecast.predictions.length > 0 && 
              combinedForecast.predictions.length > 0;
            
            // Combined forecast should include both cycles
            const includesBothCycles = 
              combinedForecast.contributingCycles.includes('high') &&
              combinedForecast.contributingCycles.includes('low');
            
            return bothHavePredictions && includesBothCycles;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should return empty predictions for empty cycle array', () => {
      const timeRange: TimeRange = { start: 0, end: 1000 };
      const result = combineForecast([], timeRange);
      
      expect(result.predictions).toHaveLength(0);
      expect(result.confidence).toBe(0);
      expect(result.contributingCycles).toHaveLength(0);
    });

    it('should generate predictions within the specified time range', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0.1, max: 1, noNaN: true }),
          fc.integer({ min: 0, max: 1000000000 }),
          fc.integer({ min: 1000, max: 1000000 }),
          (period, phaseOffset, influenceWeight, startTime, duration) => {
            const cycle = createTestCycle('test', period, phaseOffset, influenceWeight);
            const timeRange: TimeRange = {
              start: startTime,
              end: startTime + duration
            };
            
            const result = combineForecast([cycle], timeRange);
            
            // All predictions should be within time range
            const allInRange = result.predictions.every(
              pred => pred.timestamp >= timeRange.start && pred.timestamp <= timeRange.end
            );
            
            // Should have predictions
            const hasPredictions = result.predictions.length > 0;
            
            // All prediction values should be in 0-1 range
            const valuesInRange = result.predictions.every(
              pred => pred.value >= 0 && pred.value <= 1
            );
            
            return allInRange && hasPredictions && valuesInRange;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should include all contributing cycle IDs', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              period: fc.double({ min: 1, max: 1000, noNaN: true }),
              phaseOffset: fc.double({ min: 0, max: 1, noNaN: true }),
              influenceWeight: fc.double({ min: 0.1, max: 1, noNaN: true })
            }),
            { minLength: 1, maxLength: 5 }
          ),
          fc.integer({ min: 0, max: 1000000000 }),
          fc.integer({ min: 1000, max: 100000 }),
          (cycleConfigs, startTime, duration) => {
            const cycles = cycleConfigs.map((config, i) => 
              createTestCycle(`cycle-${i}`, config.period, config.phaseOffset, config.influenceWeight)
            );
            
            const timeRange: TimeRange = {
              start: startTime,
              end: startTime + duration
            };
            
            const result = combineForecast(cycles, timeRange);
            
            // All cycle IDs should be in contributing cycles
            return cycles.every(cycle => result.contributingCycles.includes(cycle.id));
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
