/**
 * Cycle validation functions
 * Validates cycle parameters according to requirements 1.1 and 1.2
 */

import type { Cycle, DataSource } from '../types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates that a period is positive
 * Requirement 1.2: Period must be a positive time duration
 */
export function validatePeriod(period: number): ValidationResult {
  const errors: string[] = [];

  if (typeof period !== 'number' || isNaN(period)) {
    errors.push('Period must be a valid number');
  } else if (period <= 0) {
    errors.push('Period must be positive');
  } else if (!isFinite(period)) {
    errors.push('Period must be finite');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates that phase offset is in the range [0, 1]
 * Requirement 1.1: Phase offset represents position in cycle (0-1)
 */
export function validatePhaseOffset(phaseOffset: number): ValidationResult {
  const errors: string[] = [];

  if (typeof phaseOffset !== 'number' || isNaN(phaseOffset)) {
    errors.push('Phase offset must be a valid number');
  } else if (phaseOffset < 0 || phaseOffset > 1) {
    errors.push('Phase offset must be between 0 and 1');
  } else if (!isFinite(phaseOffset)) {
    errors.push('Phase offset must be finite');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates that influence weight is in the range [0, 1]
 * Requirement 1.1: Influence weight is an importance factor (0-1)
 */
export function validateInfluenceWeight(weight: number): ValidationResult {
  const errors: string[] = [];

  if (typeof weight !== 'number' || isNaN(weight)) {
    errors.push('Influence weight must be a valid number');
  } else if (weight < 0 || weight > 1) {
    errors.push('Influence weight must be between 0 and 1');
  } else if (!isFinite(weight)) {
    errors.push('Influence weight must be finite');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates a data source configuration
 */
export function validateDataSource(dataSource: DataSource): ValidationResult {
  const errors: string[] = [];

  if (!dataSource || typeof dataSource !== 'object') {
    errors.push('Data source must be an object');
    return { valid: false, errors };
  }

  if (!['manual', 'mcp', 'computed'].includes(dataSource.type)) {
    errors.push('Data source type must be "manual", "mcp", or "computed"');
  }

  if (dataSource.type === 'mcp' && !dataSource.mcpModuleId) {
    errors.push('MCP data source must have mcpModuleId');
  }

  if (dataSource.updateFrequency !== undefined) {
    if (typeof dataSource.updateFrequency !== 'number' || dataSource.updateFrequency <= 0) {
      errors.push('Update frequency must be a positive number');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates a complete cycle object
 * Requirement 1.1: Validates all cycle parameters
 */
export function validateCycle(cycle: Partial<Cycle>): ValidationResult {
  const errors: string[] = [];

  // Validate required fields
  if (!cycle.id || typeof cycle.id !== 'string') {
    errors.push('Cycle must have a valid id');
  }

  if (!cycle.name || typeof cycle.name !== 'string') {
    errors.push('Cycle must have a valid name');
  }

  if (cycle.period === undefined) {
    errors.push('Cycle must have a period');
  } else {
    const periodResult = validatePeriod(cycle.period);
    errors.push(...periodResult.errors);
  }

  if (cycle.phaseOffset === undefined) {
    errors.push('Cycle must have a phase offset');
  } else {
    const phaseResult = validatePhaseOffset(cycle.phaseOffset);
    errors.push(...phaseResult.errors);
  }

  if (cycle.influenceWeight === undefined) {
    errors.push('Cycle must have an influence weight');
  } else {
    const weightResult = validateInfluenceWeight(cycle.influenceWeight);
    errors.push(...weightResult.errors);
  }

  if (!cycle.dataSource) {
    errors.push('Cycle must have a data source');
  } else {
    const dataSourceResult = validateDataSource(cycle.dataSource);
    errors.push(...dataSourceResult.errors);
  }

  if (!cycle.color || typeof cycle.color !== 'string') {
    errors.push('Cycle must have a valid color');
  }

  if (!cycle.category) {
    errors.push('Cycle must have a category');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
