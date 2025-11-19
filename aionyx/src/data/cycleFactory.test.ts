/**
 * Unit tests for cycle factory functions
 */

import { describe, it, expect } from 'vitest';
import { createCycle, createManualCycle, createMCPCycle, createComputedCycle } from './cycleFactory';
import type { CycleCategory } from '../types';

describe('Cycle Factory', () => {
  describe('createCycle', () => {
    it('should create a valid cycle with all required parameters', () => {
      const cycle = createCycle({
        name: 'Test Cycle',
        period: 30,
        category: 'financial',
        dataSource: { type: 'manual' },
      });

      expect(cycle.id).toBeDefined();
      expect(cycle.name).toBe('Test Cycle');
      expect(cycle.period).toBe(30);
      expect(cycle.phaseOffset).toBe(0); // default
      expect(cycle.influenceWeight).toBe(0.5); // default
      expect(cycle.category).toBe('financial');
      expect(cycle.dataSource.type).toBe('manual');
      expect(cycle.color).toBeDefined();
      expect(cycle.metadata).toEqual({});
    });

    it('should use provided optional parameters', () => {
      const cycle = createCycle({
        name: 'Custom Cycle',
        period: 60,
        phaseOffset: 0.25,
        influenceWeight: 0.8,
        category: 'climate',
        color: '#FF0000',
        metadata: { source: 'test' },
        dataSource: { type: 'manual' },
      });

      expect(cycle.phaseOffset).toBe(0.25);
      expect(cycle.influenceWeight).toBe(0.8);
      expect(cycle.color).toBe('#FF0000');
      expect(cycle.metadata).toEqual({ source: 'test' });
    });

    it('should throw error for invalid period', () => {
      expect(() => {
        createCycle({
          name: 'Invalid Cycle',
          period: -10,
          category: 'custom',
          dataSource: { type: 'manual' },
        });
      }).toThrow('Invalid cycle');
    });

    it('should throw error for invalid phase offset', () => {
      expect(() => {
        createCycle({
          name: 'Invalid Cycle',
          period: 30,
          phaseOffset: 1.5,
          category: 'custom',
          dataSource: { type: 'manual' },
        });
      }).toThrow('Invalid cycle');
    });

    it('should throw error for invalid influence weight', () => {
      expect(() => {
        createCycle({
          name: 'Invalid Cycle',
          period: 30,
          influenceWeight: -0.5,
          category: 'custom',
          dataSource: { type: 'manual' },
        });
      }).toThrow('Invalid cycle');
    });
  });

  describe('createManualCycle', () => {
    it('should create a manual cycle with default values', () => {
      const cycle = createManualCycle('Manual Test', 45, 'biological');

      expect(cycle.name).toBe('Manual Test');
      expect(cycle.period).toBe(45);
      expect(cycle.category).toBe('biological');
      expect(cycle.dataSource.type).toBe('manual');
      expect(cycle.phaseOffset).toBe(0);
      expect(cycle.influenceWeight).toBe(0.5);
    });

    it('should create a manual cycle with manual values', () => {
      const cycle = createManualCycle('Manual Test', 45, 'biological', {
        manualValues: [1, 2, 3, 4, 5],
        phaseOffset: 0.3,
        influenceWeight: 0.7,
      });

      expect(cycle.dataSource.type).toBe('manual');
      expect(cycle.dataSource.manualValues).toEqual([1, 2, 3, 4, 5]);
      expect(cycle.phaseOffset).toBe(0.3);
      expect(cycle.influenceWeight).toBe(0.7);
    });
  });

  describe('createMCPCycle', () => {
    it('should create an MCP cycle with module ID', () => {
      const cycle = createMCPCycle('MCP Test', 90, 'energy', 'mcp-module-123');

      expect(cycle.name).toBe('MCP Test');
      expect(cycle.period).toBe(90);
      expect(cycle.category).toBe('energy');
      expect(cycle.dataSource.type).toBe('mcp');
      expect(cycle.dataSource.mcpModuleId).toBe('mcp-module-123');
    });

    it('should create an MCP cycle with update frequency', () => {
      const cycle = createMCPCycle('MCP Test', 90, 'energy', 'mcp-module-123', {
        updateFrequency: 3600,
        phaseOffset: 0.1,
        influenceWeight: 0.9,
      });

      expect(cycle.dataSource.updateFrequency).toBe(3600);
      expect(cycle.phaseOffset).toBe(0.1);
      expect(cycle.influenceWeight).toBe(0.9);
    });
  });

  describe('createComputedCycle', () => {
    it('should create a computed cycle', () => {
      const cycle = createComputedCycle('Computed Test', 120, 'astronomical');

      expect(cycle.name).toBe('Computed Test');
      expect(cycle.period).toBe(120);
      expect(cycle.category).toBe('astronomical');
      expect(cycle.dataSource.type).toBe('computed');
    });

    it('should create a computed cycle with custom options', () => {
      const cycle = createComputedCycle('Computed Test', 120, 'astronomical', {
        phaseOffset: 0.5,
        influenceWeight: 0.6,
        color: '#00FF00',
        metadata: { derived: true },
      });

      expect(cycle.phaseOffset).toBe(0.5);
      expect(cycle.influenceWeight).toBe(0.6);
      expect(cycle.color).toBe('#00FF00');
      expect(cycle.metadata).toEqual({ derived: true });
    });
  });

  describe('Category-based default colors', () => {
    const categories: CycleCategory[] = [
      'astronomical',
      'financial',
      'climate',
      'biological',
      'energy',
      'custom',
    ];

    it('should assign different colors for different categories', () => {
      const colors = new Set<string>();
      
      categories.forEach((category) => {
        const cycle = createManualCycle('Test', 30, category);
        colors.add(cycle.color);
      });

      // Each category should have a unique default color
      expect(colors.size).toBe(categories.length);
    });
  });
});
