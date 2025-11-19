/**
 * Property-based tests for gear generation
 * Feature: aionyx-cycle-engine, Property 4: Cycle-to-Gear Correspondence
 * Validates: Requirements 1.4
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { generateGearFromCycle, generateGearsFromCycles } from './gearGenerator';
import type { Cycle, CycleCategory } from '../types';

/**
 * Arbitrary generator for valid cycles
 */
const cycleArbitrary = fc.record({
  id: fc.string({ minLength: 1 }),
  name: fc.string({ minLength: 1 }),
  period: fc.double({ min: 0.1, max: 10000, noNaN: true }),
  phaseOffset: fc.double({ min: 0, max: 1, noNaN: true }),
  influenceWeight: fc.double({ min: 0, max: 1, noNaN: true }),
  color: fc.integer({ min: 0, max: 0xFFFFFF }).map(n => `#${n.toString(16).padStart(6, '0')}`),
  category: fc.constantFrom<CycleCategory>(
    'astronomical',
    'financial',
    'climate',
    'biological',
    'energy',
    'custom'
  ),
  dataSource: fc.record({
    type: fc.constantFrom('manual', 'mcp', 'computed'),
  }),
  metadata: fc.dictionary(fc.string(), fc.anything()),
}) as fc.Arbitrary<Cycle>;

describe('Gear Generator - Property Tests', () => {
  describe('Property 4: Cycle-to-Gear Correspondence', () => {
    it('should generate exactly one gear for each cycle', () => {
      fc.assert(
        fc.property(cycleArbitrary, (cycle) => {
          const gear = generateGearFromCycle(cycle);
          
          // Gear should exist
          expect(gear).toBeDefined();
          
          // Gear ID should be derived from cycle ID
          expect(gear.id).toBe(`gear-${cycle.id}`);
          expect(gear.cycleId).toBe(cycle.id);
          
          // Gear should preserve cycle properties
          expect(gear.color).toBe(cycle.color);
          expect(gear.metadata.cycleName).toBe(cycle.name);
          expect(gear.metadata.period).toBe(cycle.period);
          expect(gear.metadata.category).toBe(cycle.category);
        }),
        { numRuns: 100 }
      );
    });

    it('should generate unique gears for different cycles', () => {
      fc.assert(
        fc.property(fc.array(cycleArbitrary, { minLength: 2, maxLength: 10 }), (cycles) => {
          // Ensure cycles have unique IDs
          const uniqueCycles = cycles.map((c, i) => ({ ...c, id: `cycle-${i}` }));
          
          const gears = generateGearsFromCycles(uniqueCycles);
          
          // Should have same number of gears as cycles
          expect(gears.length).toBe(uniqueCycles.length);
          
          // Each gear should correspond to exactly one cycle
          const gearCycleIds = gears.map(g => g.cycleId);
          const cycleIds = uniqueCycles.map(c => c.id);
          expect(gearCycleIds.sort()).toEqual(cycleIds.sort());
          
          // All gear IDs should be unique
          const gearIds = gears.map(g => g.id);
          const uniqueGearIds = new Set(gearIds);
          expect(uniqueGearIds.size).toBe(gears.length);
        }),
        { numRuns: 100 }
      );
    });

    it('should preserve cycle-to-gear mapping properties', () => {
      fc.assert(
        fc.property(cycleArbitrary, (cycle) => {
          const gear = generateGearFromCycle(cycle);
          
          // Gear size should be positive and based on period
          expect(gear.size).toBeGreaterThan(0);
          expect(Number.isFinite(gear.size)).toBe(true);
          
          // Rotation angle should be derived from phase offset
          expect(gear.rotationAngle).toBeGreaterThanOrEqual(0);
          expect(gear.rotationAngle).toBeLessThanOrEqual(360);
          
          // Position should be defined
          expect(gear.position).toBeDefined();
          expect(Number.isFinite(gear.position.x)).toBe(true);
          expect(Number.isFinite(gear.position.y)).toBe(true);
          expect(Number.isFinite(gear.position.z)).toBe(true);
        }),
        { numRuns: 100 }
      );
    });

    it('should maintain one-to-one correspondence between cycles and gears', () => {
      fc.assert(
        fc.property(fc.array(cycleArbitrary, { minLength: 1, maxLength: 20 }), (cycles) => {
          // Ensure unique cycle IDs
          const uniqueCycles = cycles.map((c, i) => ({ ...c, id: `cycle-${i}` }));
          
          const gears = generateGearsFromCycles(uniqueCycles);
          
          // For each cycle, there should be exactly one gear
          uniqueCycles.forEach(cycle => {
            const correspondingGears = gears.filter(g => g.cycleId === cycle.id);
            expect(correspondingGears.length).toBe(1);
          });
          
          // For each gear, there should be exactly one cycle
          gears.forEach(gear => {
            const correspondingCycles = uniqueCycles.filter(c => c.id === gear.cycleId);
            expect(correspondingCycles.length).toBe(1);
          });
        }),
        { numRuns: 100 }
      );
    });
  });
});
