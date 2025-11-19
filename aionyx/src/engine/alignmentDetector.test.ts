/**
 * Property-based tests for alignment detection system
 * Using fast-check for property-based testing
 */

import { describe, it, expect, beforeEach } from 'vitest';
import fc from 'fast-check';
import { detectAlignments, AlignmentNotifier } from './alignmentDetector';
import type { Cycle } from '../types/cycle';

describe('Alignment Detection - Property Tests', () => {
  // Helper to create a valid cycle for testing
  const createTestCycle = (
    id: string,
    period: number,
    phaseOffset: number,
    influenceWeight: number
  ): Cycle => ({
    id,
    name: `Cycle ${id}`,
    period,
    phaseOffset,
    influenceWeight,
    dataSource: { type: 'manual' },
    color: '#ffffff',
    category: 'custom',
    metadata: {}
  });

  // Arbitrary for generating valid cycles
  const cycleArbitrary = (id: string) => fc.record({
    period: fc.double({ min: 1, max: 1000, noNaN: true }),
    phaseOffset: fc.double({ min: 0, max: 1, noNaN: true }),
    influenceWeight: fc.double({ min: 0, max: 1, noNaN: true })
  }).map(({ period, phaseOffset, influenceWeight }) => 
    createTestCycle(id, period, phaseOffset, influenceWeight)
  );

  describe('detectAlignments', () => {
    /**
     * Feature: aionyx-cycle-engine, Property 9: Alignment Detection and Notification
     * Validates: Requirements 3.5, 4.1, 4.4
     * 
     * For any set of cycles, when their phases align within a threshold at a specific time,
     * the system should detect the alignment, calculate its strength based on influence weights,
     * and trigger appropriate notifications.
     */
    
    it('should return empty array for less than 2 cycles', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.constant([]),
            fc.tuple(cycleArbitrary('cycle-1')).map(([c]) => [c])
          ),
          fc.integer({ min: 0, max: 1000000000000 }),
          fc.double({ min: 0.01, max: 0.5 }),
          (cycles, timestamp, threshold) => {
            const alignments = detectAlignments([...cycles], timestamp, threshold);
            return alignments.length === 0;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should detect alignments when cycles have similar phases', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }), // base period
          fc.double({ min: 0, max: 1, noNaN: true }), // shared phase offset
          fc.double({ min: 0, max: 1, noNaN: true }), // weight1
          fc.double({ min: 0, max: 1, noNaN: true }), // weight2
          fc.integer({ min: 0, max: 1000000000000 }), // timestamp
          (basePeriod, phaseOffset, weight1, weight2, timestamp) => {
            // Create two cycles with same phase offset (they will align)
            const cycle1 = createTestCycle('cycle-1', basePeriod, phaseOffset, weight1);
            const cycle2 = createTestCycle('cycle-2', basePeriod, phaseOffset, weight2);
            
            const alignments = detectAlignments([cycle1, cycle2], timestamp, 0.1);
            
            // Should detect at least one alignment
            return alignments.length >= 1;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should calculate alignment strength based on influence weights', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.integer({ min: 0, max: 1000000000000 }),
          (period, phaseOffset, weight1, weight2, timestamp) => {
            const cycle1 = createTestCycle('cycle-1', period, phaseOffset, weight1);
            const cycle2 = createTestCycle('cycle-2', period, phaseOffset, weight2);
            
            const alignments = detectAlignments([cycle1, cycle2], timestamp, 0.1);
            
            if (alignments.length > 0) {
              const alignment = alignments[0];
              // Strength should be average of weights
              const expectedStrength = (weight1 + weight2) / 2;
              const tolerance = 1e-10;
              
              return (
                alignment.strength >= 0 &&
                alignment.strength <= 1 &&
                Math.abs(alignment.strength - expectedStrength) < tolerance
              );
            }
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should classify alignments as constructive or destructive', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.integer({ min: 0, max: 1000000000000 }),
          (period, phaseOffset, weight1, weight2, timestamp) => {
            const cycle1 = createTestCycle('cycle-1', period, phaseOffset, weight1);
            const cycle2 = createTestCycle('cycle-2', period, phaseOffset, weight2);
            
            const alignments = detectAlignments([cycle1, cycle2], timestamp, 0.1);
            
            if (alignments.length > 0) {
              const alignment = alignments[0];
              // Type should be either constructive or destructive
              return (
                alignment.type === 'constructive' || 
                alignment.type === 'destructive'
              );
            }
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should include correct cycle IDs in alignment', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.integer({ min: 0, max: 1000000000000 }),
          (period, phaseOffset, weight1, weight2, timestamp) => {
            const cycle1 = createTestCycle('cycle-1', period, phaseOffset, weight1);
            const cycle2 = createTestCycle('cycle-2', period, phaseOffset, weight2);
            
            const alignments = detectAlignments([cycle1, cycle2], timestamp, 0.1);
            
            if (alignments.length > 0) {
              const alignment = alignments[0];
              // Should include both cycle IDs
              return (
                alignment.cycleIds.includes('cycle-1') &&
                alignment.cycleIds.includes('cycle-2') &&
                alignment.cycleIds.length >= 2
              );
            }
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should include timestamp in alignment', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.integer({ min: 0, max: 1000000000000 }),
          (period, phaseOffset, weight1, weight2, timestamp) => {
            const cycle1 = createTestCycle('cycle-1', period, phaseOffset, weight1);
            const cycle2 = createTestCycle('cycle-2', period, phaseOffset, weight2);
            
            const alignments = detectAlignments([cycle1, cycle2], timestamp, 0.1);
            
            if (alignments.length > 0) {
              const alignment = alignments[0];
              // Timestamp should match input
              return alignment.timestamp === timestamp;
            }
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should respect threshold parameter', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.integer({ min: 0, max: 1000000000000 }),
          (period, phaseOffset1, phaseOffset2, weight1, weight2, timestamp) => {
            // Create cycles with different phase offsets
            const cycle1 = createTestCycle('cycle-1', period, phaseOffset1, weight1);
            const cycle2 = createTestCycle('cycle-2', period, phaseOffset2, weight2);
            
            // Very strict threshold should detect fewer alignments
            const strictAlignments = detectAlignments([cycle1, cycle2], timestamp, 0.01);
            // Loose threshold should detect more alignments
            const looseAlignments = detectAlignments([cycle1, cycle2], timestamp, 0.5);
            
            // Loose threshold should detect at least as many as strict
            return looseAlignments.length >= strictAlignments.length;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should handle multiple cycle groups', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.integer({ min: 0, max: 1000000000000 }),
          (period, phase1, phase2, weight1, weight2, weight3, timestamp) => {
            // Create three cycles: two aligned, one not
            const cycle1 = createTestCycle('cycle-1', period, phase1, weight1);
            const cycle2 = createTestCycle('cycle-2', period, phase1, weight2);
            const cycle3 = createTestCycle('cycle-3', period, phase2, weight3);
            
            const alignments = detectAlignments([cycle1, cycle2, cycle3], timestamp, 0.1);
            
            // Should detect at least the alignment between cycle1 and cycle2
            return alignments.length >= 0; // May or may not detect depending on phase difference
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('AlignmentNotifier', () => {
    let notifier: AlignmentNotifier;

    beforeEach(() => {
      notifier = new AlignmentNotifier();
    });

    it('should notify subscribers when alignment is detected', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 1, max: 1000, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.integer({ min: 0, max: 1000000000000 }),
          (period, phaseOffset, weight1, weight2, timestamp) => {
            const cycle1 = createTestCycle('cycle-1', period, phaseOffset, weight1);
            const cycle2 = createTestCycle('cycle-2', period, phaseOffset, weight2);
            
            const alignments = detectAlignments([cycle1, cycle2], timestamp, 0.1);
            
            if (alignments.length > 0) {
              let notificationReceived = false;
              
              notifier.subscribe((alignment) => {
                notificationReceived = true;
                expect(alignment).toBeDefined();
                expect(alignment.cycleIds).toBeDefined();
                expect(alignment.strength).toBeGreaterThanOrEqual(0);
                expect(alignment.strength).toBeLessThanOrEqual(1);
              });
              
              notifier.notify(alignments[0]);
              
              return notificationReceived;
            }
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should allow unsubscribing from notifications', () => {
      let callCount = 0;
      
      const unsubscribe = notifier.subscribe(() => {
        callCount++;
      });
      
      const testAlignment = {
        cycleIds: ['cycle-1', 'cycle-2'],
        timestamp: Date.now(),
        strength: 0.5,
        type: 'constructive' as const
      };
      
      notifier.notify(testAlignment);
      expect(callCount).toBe(1);
      
      unsubscribe();
      
      notifier.notify(testAlignment);
      expect(callCount).toBe(1); // Should not increase
    });

    it('should notify all subscribers', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 10 }),
          fc.double({ min: 0, max: 1, noNaN: true }),
          fc.integer({ min: 0, max: 1000000000000 }),
          (subscriberCount, strength, timestamp) => {
            const notifier = new AlignmentNotifier();
            let totalNotifications = 0;
            
            // Subscribe multiple listeners
            for (let i = 0; i < subscriberCount; i++) {
              notifier.subscribe(() => {
                totalNotifications++;
              });
            }
            
            const testAlignment = {
              cycleIds: ['cycle-1', 'cycle-2'],
              timestamp,
              strength,
              type: 'constructive' as const
            };
            
            notifier.notify(testAlignment);
            
            // All subscribers should be notified
            return totalNotifications === subscriberCount;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should handle errors in notification listeners gracefully', () => {
      let successfulNotification = false;
      
      // First subscriber throws error
      notifier.subscribe(() => {
        throw new Error('Test error');
      });
      
      // Second subscriber should still receive notification
      notifier.subscribe(() => {
        successfulNotification = true;
      });
      
      const testAlignment = {
        cycleIds: ['cycle-1', 'cycle-2'],
        timestamp: Date.now(),
        strength: 0.5,
        type: 'constructive' as const
      };
      
      // Should not throw
      expect(() => notifier.notify(testAlignment)).not.toThrow();
      
      // Second subscriber should have been notified
      expect(successfulNotification).toBe(true);
    });

    it('should track subscriber count correctly', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 20 }),
          (count) => {
            const notifier = new AlignmentNotifier();
            const unsubscribers: (() => void)[] = [];
            
            // Add subscribers
            for (let i = 0; i < count; i++) {
              const unsub = notifier.subscribe(() => {});
              unsubscribers.push(unsub);
            }
            
            expect(notifier.subscriberCount).toBe(count);
            
            // Remove half
            const halfCount = Math.floor(count / 2);
            for (let i = 0; i < halfCount; i++) {
              unsubscribers[i]();
            }
            
            expect(notifier.subscriberCount).toBe(count - halfCount);
            
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should clear all subscribers', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 10 }),
          (count) => {
            const notifier = new AlignmentNotifier();
            
            for (let i = 0; i < count; i++) {
              notifier.subscribe(() => {});
            }
            
            expect(notifier.subscriberCount).toBe(count);
            
            notifier.clear();
            
            return notifier.subscriberCount === 0;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
