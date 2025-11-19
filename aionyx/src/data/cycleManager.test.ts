/**
 * Tests for Cycle Manager
 * Requirements: 1.1, 1.4, 1.5
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { CycleManager } from './cycleManager';
import { createManualCycle } from './cycleFactory';
import { clearAllData } from './cycleStore';

describe('CycleManager', () => {
  let manager: CycleManager;

  beforeEach(async () => {
    manager = new CycleManager();
    await clearAllData();
  });

  describe('CRUD Operations', () => {
    it('should create a cycle with validation', async () => {
      const cycle = createManualCycle('Test Cycle', 30, 'financial');
      
      const created = await manager.create(cycle);
      
      expect(created.id).toBe(cycle.id);
      expect(created.name).toBe('Test Cycle');
      expect(created.period).toBe(30);
    });

    it('should reject invalid cycles during creation', async () => {
      const invalidCycle = createManualCycle('Invalid', 30, 'financial');
      invalidCycle.period = -10; // Invalid period
      
      await expect(manager.create(invalidCycle)).rejects.toThrow();
    });

    it('should read a cycle by ID', async () => {
      const cycle = createManualCycle('Read Test', 45, 'climate');
      await manager.create(cycle);
      
      const read = await manager.read(cycle.id);
      
      expect(read.id).toBe(cycle.id);
      expect(read.name).toBe('Read Test');
    });

    it('should throw error when reading non-existent cycle', async () => {
      await expect(manager.read('non-existent-id')).rejects.toThrow();
    });

    it('should update a cycle with validation', async () => {
      const cycle = createManualCycle('Update Test', 60, 'energy');
      await manager.create(cycle);
      
      cycle.name = 'Updated Name';
      cycle.period = 90;
      
      const updated = await manager.update(cycle);
      
      expect(updated.name).toBe('Updated Name');
      expect(updated.period).toBe(90);
    });

    it('should reject invalid updates', async () => {
      const cycle = createManualCycle('Update Test', 60, 'energy');
      await manager.create(cycle);
      
      cycle.influenceWeight = 2.0; // Invalid weight
      
      await expect(manager.update(cycle)).rejects.toThrow();
    });

    it('should delete a cycle', async () => {
      const cycle = createManualCycle('Delete Test', 30, 'biological');
      await manager.create(cycle);
      
      await manager.delete(cycle.id);
      
      await expect(manager.read(cycle.id)).rejects.toThrow();
    });

    it('should list all cycles', async () => {
      const cycle1 = createManualCycle('Cycle 1', 30, 'financial');
      const cycle2 = createManualCycle('Cycle 2', 60, 'climate');
      
      await manager.create(cycle1);
      await manager.create(cycle2);
      
      const cycles = await manager.list();
      
      expect(cycles.length).toBe(2);
    });
  });

  describe('Search and Filtering', () => {
    beforeEach(async () => {
      await manager.create(createManualCycle('Bitcoin', 1460, 'financial', { 
        influenceWeight: 0.8 
      }));
      await manager.create(createManualCycle('ENSO', 1825, 'climate', { 
        influenceWeight: 0.6 
      }));
      await manager.create(createManualCycle('Lunar', 29.53, 'astronomical', { 
        influenceWeight: 0.9 
      }));
    });

    it('should filter by category', async () => {
      const financial = await manager.search({ category: 'financial' });
      
      expect(financial.length).toBe(1);
      expect(financial[0].name).toBe('Bitcoin');
    });

    it('should filter by name contains', async () => {
      const results = await manager.search({ nameContains: 'bit' });
      
      expect(results.length).toBe(1);
      expect(results[0].name).toBe('Bitcoin');
    });

    it('should filter by period range', async () => {
      const results = await manager.search({ 
        minPeriod: 1000, 
        maxPeriod: 2000 
      });
      
      expect(results.length).toBe(2);
    });

    it('should filter by influence weight', async () => {
      const results = await manager.search({ minInfluence: 0.7 });
      
      expect(results.length).toBe(2);
    });

    it('should combine multiple filters', async () => {
      const results = await manager.search({
        category: 'financial',
        minPeriod: 1000,
      });
      
      expect(results.length).toBe(1);
      expect(results[0].name).toBe('Bitcoin');
    });
  });

  describe('Sorting', () => {
    beforeEach(async () => {
      await manager.create(createManualCycle('Zebra', 100, 'financial'));
      await manager.create(createManualCycle('Alpha', 50, 'climate'));
      await manager.create(createManualCycle('Beta', 75, 'energy'));
    });

    it('should sort by name ascending', async () => {
      const cycles = await manager.list();
      const sorted = manager.sort(cycles, { field: 'name', direction: 'asc' });
      
      expect(sorted[0].name).toBe('Alpha');
      expect(sorted[2].name).toBe('Zebra');
    });

    it('should sort by period descending', async () => {
      const cycles = await manager.list();
      const sorted = manager.sort(cycles, { field: 'period', direction: 'desc' });
      
      expect(sorted[0].period).toBe(100);
      expect(sorted[2].period).toBe(50);
    });
  });

  describe('Utility Methods', () => {
    it('should check if cycle exists', async () => {
      const cycle = createManualCycle('Exists Test', 30, 'custom');
      await manager.create(cycle);
      
      expect(await manager.exists(cycle.id)).toBe(true);
      expect(await manager.exists('non-existent')).toBe(false);
    });

    it('should count cycles', async () => {
      await manager.create(createManualCycle('C1', 30, 'financial'));
      await manager.create(createManualCycle('C2', 60, 'climate'));
      
      expect(await manager.count()).toBe(2);
    });

    it('should find by category', async () => {
      await manager.create(createManualCycle('F1', 30, 'financial'));
      await manager.create(createManualCycle('F2', 60, 'financial'));
      
      const financial = await manager.findByCategory('financial');
      
      expect(financial.length).toBe(2);
    });

    it('should find by name', async () => {
      await manager.create(createManualCycle('Bitcoin Halving', 1460, 'financial'));
      
      const results = await manager.findByName('Bitcoin');
      
      expect(results.length).toBe(1);
    });
  });
});
