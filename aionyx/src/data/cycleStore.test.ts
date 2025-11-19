/**
 * Property-based tests for cycle persistence
 * Feature: aionyx-cycle-engine, Property 1: Cycle Creation and Persistence Round-Trip
 * Validates: Requirements 1.1, 1.5
 */

import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import type { Cycle, CycleCategory, DataSource } from '../types';
import {
  createCycleInDB,
  readCycleFromDB,
  updateCycleInDB,
  deleteCycleFromDB,
  listCycles,
  clearAllData,
} from './cycleStore';

// Arbitraries for generating random valid cycles

const categoryArbitrary = fc.constantFrom<CycleCategory>(
  'astronomical',
  'financial',
  'climate',
  'biological',
  'energy',
  'custom'
);

const dataSourceArbitrary: fc.Arbitrary<DataSource> = fc.oneof(
  fc.record({
    type: fc.constant('manual' as const),
    manualValues: fc.option(fc.array(fc.double({ min: -1000, max: 1000 })), { nil: undefined }),
    updateFrequency: fc.option(fc.integer({ min: 1, max: 3600 }), { nil: undefined }),
  }),
  fc.record({
    type: fc.constant('mcp' as const),
    mcpModuleId: fc.string({ minLength: 1, maxLength: 50 }),
    updateFrequency: fc.option(fc.integer({ min: 1, max: 3600 }), { nil: undefined }),
  }),
  fc.record({
    type: fc.constant('computed' as const),
    updateFrequency: fc.option(fc.integer({ min: 1, max: 3600 }), { nil: undefined }),
  })
);

const hexColorArbitrary = fc.integer({ min: 0, max: 0xFFFFFF }).map(num => 
  `#${num.toString(16).padStart(6, '0')}`
);

const cycleArbitrary: fc.Arbitrary<Cycle> = fc.record({
  id: fc.string({ minLength: 5, maxLength: 50 }),
  name: fc.string({ minLength: 1, maxLength: 100 }),
  period: fc.double({ min: 0.001, max: 100000, noNaN: true }),
  phaseOffset: fc.double({ min: 0, max: 1, noNaN: true }),
  influenceWeight: fc.double({ min: 0, max: 1, noNaN: true }),
  dataSource: dataSourceArbitrary,
  color: hexColorArbitrary,
  category: categoryArbitrary,
  metadata: fc.dictionary(
    fc.string({ minLength: 1, maxLength: 20 }),
    fc.oneof(
      fc.string(),
      fc.integer(),
      fc.double(),
      fc.boolean()
    )
  ),
});

describe('Cycle Persistence - Property-Based Tests', () => {
  beforeEach(async () => {
    // Clear all data before each test
    try {
      await clearAllData();
    } catch (error) {
      // Database might not exist yet, which is fine
    }
  });

  /**
   * Feature: aionyx-cycle-engine, Property 1: Cycle Creation and Persistence Round-Trip
   * Validates: Requirements 1.1, 1.5
   * 
   * For any valid cycle with period, phase offset, influence weight, and data source,
   * creating and saving the cycle then loading it from storage should return an
   * equivalent cycle with all parameters preserved.
   */
  it('should preserve all cycle parameters through save and load (round-trip)', async () => {
    await fc.assert(
      fc.asyncProperty(cycleArbitrary, async (cycle) => {
        // Ensure unique ID for this test run
        const uniqueCycle = { ...cycle, id: `${cycle.id}-${Date.now()}-${Math.random()}` };
        
        // Save the cycle to the database
        await createCycleInDB(uniqueCycle, 'modern');
        
        // Load it back
        const loadedCycle = await readCycleFromDB(uniqueCycle.id);
        
        // Verify all parameters are preserved
        expect(loadedCycle.id).toBe(uniqueCycle.id);
        expect(loadedCycle.name).toBe(uniqueCycle.name);
        expect(loadedCycle.period).toBe(uniqueCycle.period);
        expect(loadedCycle.phaseOffset).toBe(uniqueCycle.phaseOffset);
        expect(loadedCycle.influenceWeight).toBe(uniqueCycle.influenceWeight);
        expect(loadedCycle.color).toBe(uniqueCycle.color);
        expect(loadedCycle.category).toBe(uniqueCycle.category);
        
        // Verify data source is preserved
        expect(loadedCycle.dataSource.type).toBe(uniqueCycle.dataSource.type);
        if (uniqueCycle.dataSource.type === 'mcp') {
          expect(loadedCycle.dataSource.mcpModuleId).toBe(uniqueCycle.dataSource.mcpModuleId);
        }
        if (uniqueCycle.dataSource.manualValues) {
          expect(loadedCycle.dataSource.manualValues).toEqual(uniqueCycle.dataSource.manualValues);
        }
        if (uniqueCycle.dataSource.updateFrequency) {
          expect(loadedCycle.dataSource.updateFrequency).toBe(uniqueCycle.dataSource.updateFrequency);
        }
        
        // Verify metadata is preserved
        expect(loadedCycle.metadata).toEqual(uniqueCycle.metadata);
      }),
      { numRuns: 100 }
    );
  });

  it('should handle update operations correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        cycleArbitrary,
        fc.string({ minLength: 1, maxLength: 100 }),
        fc.double({ min: 0.001, max: 100000, noNaN: true }),
        async (originalCycle, newName, newPeriod) => {
          // Ensure unique ID
          const uniqueCycle = { ...originalCycle, id: `${originalCycle.id}-${Date.now()}-${Math.random()}` };
          
          // Create initial cycle
          await createCycleInDB(uniqueCycle, 'modern');
          
          // Update it
          const updatedCycle: Cycle = {
            ...uniqueCycle,
            name: newName,
            period: newPeriod,
          };
          
          await updateCycleInDB(updatedCycle);
          
          // Read it back
          const loadedCycle = await readCycleFromDB(uniqueCycle.id);
          
          // Verify updates were applied
          expect(loadedCycle.name).toBe(newName);
          expect(loadedCycle.period).toBe(newPeriod);
          
          // Verify other fields remain unchanged
          expect(loadedCycle.id).toBe(uniqueCycle.id);
          expect(loadedCycle.phaseOffset).toBe(uniqueCycle.phaseOffset);
          expect(loadedCycle.influenceWeight).toBe(uniqueCycle.influenceWeight);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle delete operations correctly', async () => {
    await fc.assert(
      fc.asyncProperty(cycleArbitrary, async (cycle) => {
        // Ensure unique ID
        const uniqueCycle = { ...cycle, id: `${cycle.id}-${Date.now()}-${Math.random()}` };
        
        // Create cycle
        await createCycleInDB(uniqueCycle, 'modern');
        
        // Verify it exists
        const loadedCycle = await readCycleFromDB(uniqueCycle.id);
        expect(loadedCycle.id).toBe(uniqueCycle.id);
        
        // Delete it
        await deleteCycleFromDB(uniqueCycle.id);
        
        // Verify it's gone
        await expect(readCycleFromDB(uniqueCycle.id)).rejects.toThrow();
      }),
      { numRuns: 100 }
    );
  });

  it('should list cycles correctly by mode', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(cycleArbitrary, { minLength: 2, maxLength: 10 }),
        async (cycles) => {
          // Ensure unique IDs by appending timestamp and index
          const timestamp = Date.now();
          const uniqueCycles = cycles.map((cycle, index) => ({
            ...cycle,
            id: `${cycle.id}-${timestamp}-${index}`,
          }));
          
          // Create half as ancient, half as modern
          const midpoint = Math.floor(uniqueCycles.length / 2);
          
          for (let i = 0; i < uniqueCycles.length; i++) {
            const mode = i < midpoint ? 'ancient' : 'modern';
            await createCycleInDB(uniqueCycles[i], mode);
          }
          
          // List ancient cycles created in this test run
          const allAncientCycles = await listCycles('ancient');
          const testAncientCycles = allAncientCycles.filter(c => c.id.includes(`-${timestamp}-`));
          expect(testAncientCycles.length).toBe(midpoint);
          
          // List modern cycles created in this test run
          const allModernCycles = await listCycles('modern');
          const testModernCycles = allModernCycles.filter(c => c.id.includes(`-${timestamp}-`));
          expect(testModernCycles.length).toBe(uniqueCycles.length - midpoint);
          
          // List all cycles created in this test run
          const allCycles = await listCycles();
          const testCycles = allCycles.filter(c => c.id.includes(`-${timestamp}-`));
          expect(testCycles.length).toBe(uniqueCycles.length);
        }
      ),
      { numRuns: 50 }
    );
  });
});
