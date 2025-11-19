/**
 * Cycle factory functions for creating new cycles
 * Requirement 1.1: Create cycles with proper parameters
 */

import type { Cycle, CycleCategory, DataSource } from '../types';
import { validateCycle } from './cycleValidation';

export interface CreateCycleParams {
  name: string;
  period: number;
  phaseOffset?: number;
  influenceWeight?: number;
  dataSource: DataSource;
  color?: string;
  category: CycleCategory;
  metadata?: Record<string, any>;
}

/**
 * Generates a unique ID for a cycle
 */
function generateCycleId(): string {
  return `cycle-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Generates a default color based on category
 */
function getDefaultColor(category: CycleCategory): string {
  const colorMap: Record<CycleCategory, string> = {
    astronomical: '#4A90E2',
    financial: '#50E3C2',
    climate: '#7ED321',
    biological: '#F5A623',
    energy: '#D0021B',
    custom: '#9013FE',
  };
  return colorMap[category] || '#FFFFFF';
}

/**
 * Creates a new cycle with validation
 * Throws an error if validation fails
 * 
 * @param params - Cycle creation parameters
 * @returns A validated Cycle object
 * @throws Error if validation fails
 */
export function createCycle(params: CreateCycleParams): Cycle {
  const cycle: Cycle = {
    id: generateCycleId(),
    name: params.name,
    period: params.period,
    phaseOffset: params.phaseOffset ?? 0,
    influenceWeight: params.influenceWeight ?? 0.5,
    dataSource: params.dataSource,
    color: params.color ?? getDefaultColor(params.category),
    category: params.category,
    metadata: params.metadata ?? {},
  };

  const validation = validateCycle(cycle);
  if (!validation.valid) {
    throw new Error(`Invalid cycle: ${validation.errors.join(', ')}`);
  }

  return cycle;
}

/**
 * Creates a manual data source cycle
 * Convenience function for cycles with manual data input
 */
export function createManualCycle(
  name: string,
  period: number,
  category: CycleCategory,
  options?: {
    phaseOffset?: number;
    influenceWeight?: number;
    color?: string;
    manualValues?: number[];
    metadata?: Record<string, any>;
  }
): Cycle {
  return createCycle({
    name,
    period,
    category,
    phaseOffset: options?.phaseOffset,
    influenceWeight: options?.influenceWeight,
    color: options?.color,
    metadata: options?.metadata,
    dataSource: {
      type: 'manual',
      manualValues: options?.manualValues,
    },
  });
}

/**
 * Creates an MCP-connected cycle
 * Convenience function for cycles with MCP data sources
 */
export function createMCPCycle(
  name: string,
  period: number,
  category: CycleCategory,
  mcpModuleId: string,
  options?: {
    phaseOffset?: number;
    influenceWeight?: number;
    color?: string;
    updateFrequency?: number;
    metadata?: Record<string, any>;
  }
): Cycle {
  return createCycle({
    name,
    period,
    category,
    phaseOffset: options?.phaseOffset,
    influenceWeight: options?.influenceWeight,
    color: options?.color,
    metadata: options?.metadata,
    dataSource: {
      type: 'mcp',
      mcpModuleId,
      updateFrequency: options?.updateFrequency,
    },
  });
}

/**
 * Creates a computed cycle
 * Convenience function for cycles derived from other cycles
 */
export function createComputedCycle(
  name: string,
  period: number,
  category: CycleCategory,
  options?: {
    phaseOffset?: number;
    influenceWeight?: number;
    color?: string;
    metadata?: Record<string, any>;
  }
): Cycle {
  return createCycle({
    name,
    period,
    category,
    phaseOffset: options?.phaseOffset,
    influenceWeight: options?.influenceWeight,
    color: options?.color,
    metadata: options?.metadata,
    dataSource: {
      type: 'computed',
    },
  });
}
