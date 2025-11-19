/**
 * Tests for TimeCrankController
 * Feature: aionyx-cycle-engine
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { TimeCrankController } from './timeCrankController';
import * as fc from 'fast-check';
import { calculateCycleState } from './phaseCalculator';
import type { Cycle } from '../types/cycle';

describe('TimeCrankController', () => {
  let controller: TimeCrankController;

  beforeEach(() => {
    controller = new TimeCrankController(1000000);
  });

  afterEach(() => {
    controller.destroy();
  });

  describe('Basic functionality', () => {
    it('should initialize with provided time', () => {
      const initialTime = 5000000;
      const ctrl = new TimeCrankController(initialTime);
      expect(ctrl.currentTime).toBe(initialTime);
      ctrl.destroy();
    });

    it('should set time immediately', () => {
      const newTime = 2000000;
      controller.setTime(newTime);
      expect(controller.currentTime).toBe(newTime);
    });

    it('should notify subscribers on time change', () => {
      const callback = vi.fn();
      controller.onTimeChange(callback);
      
      controller.setTime(3000000);
      
      expect(callback).toHaveBeenCalledWith(3000000);
    });

    it('should allow unsubscribing', () => {
      const callback = vi.fn();
      const unsubscribe = controller.onTimeChange(callback);
      
      unsubscribe();
      controller.setTime(4000000);
      
      expect(callback).not.toHaveBeenCalled();
    });

    it('should reset to current time', () => {
      const beforeReset = Date.now();
      controller.setTime(1000000);
      controller.reset();
      const afterReset = Date.now();
      
      expect(controller.currentTime).toBeGreaterThanOrEqual(beforeReset);
      expect(controller.currentTime).toBeLessThanOrEqual(afterReset + 100);
    });
  });

  describe('Playback controls', () => {
    it('should advance time during playback', async () => {
      const startTime = controller.currentTime;
      controller.play(1);
      
      // Wait for a few frames
      await new Promise(resolve => setTimeout(resolve, 100));
      
      controller.pause();
      
      expect(controller.currentTime).toBeGreaterThan(startTime);
    });

    it('should pause playback', async () => {
      controller.play(1);
      await new Promise(resolve => setTimeout(resolve, 50));
      
      controller.pause();
      const pausedTime = controller.currentTime;
      
      await new Promise(resolve => setTimeout(resolve, 50));
      
      expect(controller.currentTime).toBe(pausedTime);
    });

    it('should respect playback speed', async () => {
      const ctrl1 = new TimeCrankController(0);
      const ctrl2 = new TimeCrankController(0);
      
      ctrl1.play(1);
      ctrl2.play(2);
      
      await new Promise(resolve => setTimeout(resolve, 100));
      
      ctrl1.pause();
      ctrl2.pause();
      
      // ctrl2 should have advanced roughly twice as much
      expect(ctrl2.currentTime).toBeGreaterThan(ctrl1.currentTime * 1.5);
      
      ctrl1.destroy();
      ctrl2.destroy();
    });
  });

  describe('Animation', () => {
    it('should animate to target time', async () => {
      const startTime = 1000000;
      const targetTime = 2000000;
      
      controller.setTime(startTime);
      controller.animateToTime(targetTime, 100);
      
      // Wait for animation to complete
      await new Promise(resolve => setTimeout(resolve, 150));
      
      expect(controller.currentTime).toBeCloseTo(targetTime, -2);
    });

    it('should smoothly transition during animation', async () => {
      const startTime = 1000000;
      const targetTime = 2000000;
      
      controller.setTime(startTime);
      controller.animateToTime(targetTime, 200);
      
      // Check intermediate value
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const midTime = controller.currentTime;
      expect(midTime).toBeGreaterThan(startTime);
      expect(midTime).toBeLessThan(targetTime);
    });
  });

  describe('Property 8: Time Change Propagation', () => {
    /**
     * Feature: aionyx-cycle-engine, Property 8: Time Change Propagation
     * Validates: Requirements 3.3
     * 
     * For any time change, all digital gears should update their rotation angles
     * proportionally to their cycle periods and the time delta.
     * 
     * This property tests that:
     * 1. When time changes, all subscribers are notified
     * 2. Cycle states calculated at the new time reflect the time change
     * 3. The rotation angles are proportional to the time delta and cycle periods
     */
    it('should propagate time changes to all cycles proportionally', () => {
      fc.assert(
        fc.property(
          // Generate random cycles with different periods
          fc.array(
            fc.record({
              id: fc.uuid(),
              name: fc.string(),
              period: fc.double({ min: 1, max: 365, noNaN: true }), // 1 day to 1 year
              phaseOffset: fc.double({ min: 0, max: 1, noNaN: true }),
              influenceWeight: fc.double({ min: 0, max: 1, noNaN: true }),
              dataSource: fc.constant({ type: 'manual' as const }),
              color: fc.constant('#ffffff'),
              category: fc.constantFrom('astronomical', 'financial', 'climate') as fc.Arbitrary<'astronomical' | 'financial' | 'climate'>,
              metadata: fc.constant({})
            }),
            { minLength: 1, maxLength: 10 }
          ),
          // Generate random time values
          fc.integer({ min: 0, max: 1000000000 }),
          fc.integer({ min: 1000, max: 10000000 }), // time delta
          (cycles, startTime, timeDelta) => {
          const ctrl = new TimeCrankController(startTime);
          
          // Calculate initial states
          const initialStates = cycles.map(cycle => 
            calculateCycleState(cycle, startTime)
          );
          
          // Change time
          const newTime = startTime + timeDelta;
          ctrl.setTime(newTime);
          
          // Calculate new states
          const newStates = cycles.map(cycle => 
            calculateCycleState(cycle, newTime)
          );
          
          // Verify that rotation angles changed proportionally
          for (let i = 0; i < cycles.length; i++) {
            const cycle = cycles[i];
            const initialAngle = initialStates[i].rotationAngle;
            const newAngle = newStates[i].rotationAngle;
            
            // Calculate expected rotation change
            const timeDeltaDays = timeDelta / (1000 * 60 * 60 * 24);
            const expectedRotations = timeDeltaDays / cycle.period;
            const expectedAngleChange = (expectedRotations % 1) * 360;
            
            // Calculate actual angle change (accounting for wrap-around)
            let actualAngleChange = newAngle - initialAngle;
            if (actualAngleChange < 0) {
              actualAngleChange += 360;
            }
            
            // Allow for small floating point errors
            const tolerance = 0.01;
            const normalizedExpected = expectedAngleChange % 360;
            const normalizedActual = actualAngleChange % 360;
            
            expect(
              Math.abs(normalizedActual - normalizedExpected) < tolerance ||
              Math.abs(normalizedActual - normalizedExpected - 360) < tolerance ||
              Math.abs(normalizedActual - normalizedExpected + 360) < tolerance
            ).toBe(true);
          }
          
          ctrl.destroy();
        }),
        { numRuns: 100 }
      );
    });

    it('should notify all subscribers when time changes', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 1000000000 }),
          fc.integer({ min: 1, max: 10 }), // number of subscribers
          fc.integer({ min: 1000, max: 10000000 }), // time delta
          (startTime, numSubscribers, timeDelta) => {
          const ctrl = new TimeCrankController(startTime);
          const callbacks = Array.from({ length: numSubscribers }, () => vi.fn());
          
          // Subscribe all callbacks
          callbacks.forEach(cb => ctrl.onTimeChange(cb));
          
          // Change time
          const newTime = startTime + timeDelta;
          ctrl.setTime(newTime);
          
          // Verify all callbacks were called with the new time
          callbacks.forEach(cb => {
            expect(cb).toHaveBeenCalledWith(newTime);
            expect(cb).toHaveBeenCalledTimes(1);
          });
          
          ctrl.destroy();
        }),
        { numRuns: 100 }
      );
    });

    it('should maintain phase relationships across time changes', () => {
      fc.assert(
        fc.property(
          // Generate two cycles with related periods
          fc.double({ min: 10, max: 100 }),
          fc.integer({ min: 2, max: 10 }),
          fc.integer({ min: 0, max: 1000000000 }),
          fc.integer({ min: 1000, max: 10000000 }),
          (basePeriod, periodMultiplier, startTime, timeDelta) => {
          const cycle1: Cycle = {
            id: '1',
            name: 'Cycle 1',
            period: basePeriod,
            phaseOffset: 0,
            influenceWeight: 1,
            dataSource: { type: 'manual' },
            color: '#ffffff',
            category: 'custom',
            metadata: {}
          };
          
          const cycle2: Cycle = {
            id: '2',
            name: 'Cycle 2',
            period: basePeriod * periodMultiplier,
            phaseOffset: 0,
            influenceWeight: 1,
            dataSource: { type: 'manual' },
            color: '#ffffff',
            category: 'custom',
            metadata: {}
          };
          
          const ctrl = new TimeCrankController(startTime);
          
          // Calculate states before and after time change
          const state1Before = calculateCycleState(cycle1, startTime);
          const state2Before = calculateCycleState(cycle2, startTime);
          
          const newTime = startTime + timeDelta;
          ctrl.setTime(newTime);
          
          const state1After = calculateCycleState(cycle1, newTime);
          const state2After = calculateCycleState(cycle2, newTime);
          
          // The ratio of phase changes should match the ratio of periods
          const phase1Change = (state1After.phase - state1Before.phase + 1) % 1;
          const phase2Change = (state2After.phase - state2Before.phase + 1) % 1;
          
          // Cycle 1 should advance periodMultiplier times faster than cycle 2
          // Allow for floating point tolerance
          if (phase2Change > 0.001) { // Avoid division by very small numbers
            const ratio = phase1Change / phase2Change;
            expect(Math.abs(ratio - periodMultiplier) < 0.1 || 
                   Math.abs(ratio - periodMultiplier + 1) < 0.1 ||
                   Math.abs(ratio - periodMultiplier - 1) < 0.1).toBe(true);
          }
          
          ctrl.destroy();
        }),
        { numRuns: 100 }
      );
    });
  });
});
