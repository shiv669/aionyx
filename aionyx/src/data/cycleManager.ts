/**
 * Cycle Manager - Application layer for cycle CRUD operations
 * Requirements: 1.1, 1.4, 1.5
 * 
 * Provides high-level cycle management with validation, persistence,
 * and search/filtering capabilities.
 */

import type { Cycle, CycleCategory } from '../types';
import { validateCycle } from './cycleValidation';
import {
  createCycleInDB,
  readCycleFromDB,
  updateCycleInDB,
  deleteCycleFromDB,
  listCycles,
  type CycleStoreError,
} from './cycleStore';

export interface CycleManagerError {
  type: 'validation' | 'storage' | 'not_found' | 'unknown';
  message: string;
  details?: string[];
  originalError?: Error | CycleStoreError;
}

export interface CycleSearchOptions {
  category?: CycleCategory;
  mode?: 'ancient' | 'modern';
  nameContains?: string;
  minPeriod?: number;
  maxPeriod?: number;
  minInfluence?: number;
  maxInfluence?: number;
}

export interface CycleSortOptions {
  field: 'name' | 'period' | 'influenceWeight' | 'category';
  direction: 'asc' | 'desc';
}

/**
 * Cycle Manager class providing CRUD operations with validation
 */
export class CycleManager {
  /**
   * Create a new cycle with validation and persistence
   * Requirement 1.1: Accept cycle parameters
   * Requirement 1.5: Persist cycle configuration
   * 
   * @throws CycleManagerError if validation or storage fails
   */
  async create(
    cycle: Cycle,
    mode: 'ancient' | 'modern' = 'modern'
  ): Promise<Cycle> {
    // Validate before persistence
    const validation = validateCycle(cycle);
    if (!validation.valid) {
      throw {
        type: 'validation',
        message: 'Cycle validation failed',
        details: validation.errors,
      } as CycleManagerError;
    }

    try {
      await createCycleInDB(cycle, mode);
      return cycle;
    } catch (error) {
      const storeError = error as CycleStoreError;
      throw {
        type: 'storage',
        message: storeError.message,
        originalError: storeError,
      } as CycleManagerError;
    }
  }

  /**
   * Read a cycle by ID
   * 
   * @throws CycleManagerError if cycle not found or read fails
   */
  async read(id: string): Promise<Cycle> {
    try {
      return await readCycleFromDB(id);
    } catch (error) {
      const storeError = error as CycleStoreError;
      throw {
        type: storeError.type === 'not_found' ? 'not_found' : 'storage',
        message: storeError.message,
        originalError: storeError,
      } as CycleManagerError;
    }
  }

  /**
   * Update an existing cycle with validation
   * 
   * @throws CycleManagerError if validation or update fails
   */
  async update(cycle: Cycle): Promise<Cycle> {
    // Validate before update
    const validation = validateCycle(cycle);
    if (!validation.valid) {
      throw {
        type: 'validation',
        message: 'Cycle validation failed',
        details: validation.errors,
      } as CycleManagerError;
    }

    try {
      await updateCycleInDB(cycle);
      return cycle;
    } catch (error) {
      const storeError = error as CycleStoreError;
      throw {
        type: storeError.type === 'not_found' ? 'not_found' : 'storage',
        message: storeError.message,
        originalError: storeError,
      } as CycleManagerError;
    }
  }

  /**
   * Delete a cycle by ID
   * 
   * @throws CycleManagerError if deletion fails
   */
  async delete(id: string): Promise<void> {
    try {
      await deleteCycleFromDB(id);
    } catch (error) {
      const storeError = error as CycleStoreError;
      throw {
        type: 'storage',
        message: storeError.message,
        originalError: storeError,
      } as CycleManagerError;
    }
  }

  /**
   * List all cycles, optionally filtered by mode
   * 
   * @throws CycleManagerError if listing fails
   */
  async list(mode?: 'ancient' | 'modern'): Promise<Cycle[]> {
    try {
      return await listCycles(mode);
    } catch (error) {
      const storeError = error as CycleStoreError;
      throw {
        type: 'storage',
        message: storeError.message,
        originalError: storeError,
      } as CycleManagerError;
    }
  }

  /**
   * Search cycles with filtering options
   * Requirement 1.4: Implement cycle search and filtering
   */
  async search(options: CycleSearchOptions = {}): Promise<Cycle[]> {
    try {
      // Get base list filtered by mode if specified
      let cycles = await listCycles(options.mode);

      // Apply filters
      if (options.category) {
        cycles = cycles.filter(c => c.category === options.category);
      }

      if (options.nameContains) {
        const searchTerm = options.nameContains.toLowerCase();
        cycles = cycles.filter(c => 
          c.name.toLowerCase().includes(searchTerm)
        );
      }

      if (options.minPeriod !== undefined) {
        cycles = cycles.filter(c => c.period >= options.minPeriod!);
      }

      if (options.maxPeriod !== undefined) {
        cycles = cycles.filter(c => c.period <= options.maxPeriod!);
      }

      if (options.minInfluence !== undefined) {
        cycles = cycles.filter(c => c.influenceWeight >= options.minInfluence!);
      }

      if (options.maxInfluence !== undefined) {
        cycles = cycles.filter(c => c.influenceWeight <= options.maxInfluence!);
      }

      return cycles;
    } catch (error) {
      const storeError = error as CycleStoreError;
      throw {
        type: 'storage',
        message: storeError.message,
        originalError: storeError,
      } as CycleManagerError;
    }
  }

  /**
   * Sort cycles by specified field and direction
   */
  sort(cycles: Cycle[], options: CycleSortOptions): Cycle[] {
    const { field, direction } = options;
    const multiplier = direction === 'asc' ? 1 : -1;

    return [...cycles].sort((a, b) => {
      let aVal: string | number;
      let bVal: string | number;

      switch (field) {
        case 'name':
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case 'period':
          aVal = a.period;
          bVal = b.period;
          break;
        case 'influenceWeight':
          aVal = a.influenceWeight;
          bVal = b.influenceWeight;
          break;
        case 'category':
          aVal = a.category;
          bVal = b.category;
          break;
        default:
          return 0;
      }

      if (aVal < bVal) return -1 * multiplier;
      if (aVal > bVal) return 1 * multiplier;
      return 0;
    });
  }

  /**
   * Find cycles by category
   */
  async findByCategory(category: CycleCategory): Promise<Cycle[]> {
    return this.search({ category });
  }

  /**
   * Find cycles by name (partial match)
   */
  async findByName(name: string): Promise<Cycle[]> {
    return this.search({ nameContains: name });
  }

  /**
   * Check if a cycle exists by ID
   */
  async exists(id: string): Promise<boolean> {
    try {
      await this.read(id);
      return true;
    } catch (error) {
      const managerError = error as CycleManagerError;
      if (managerError.type === 'not_found') {
        return false;
      }
      throw error;
    }
  }

  /**
   * Count total cycles, optionally filtered by mode
   */
  async count(mode?: 'ancient' | 'modern'): Promise<number> {
    const cycles = await this.list(mode);
    return cycles.length;
  }
}

/**
 * Default singleton instance for convenience
 */
export const cycleManager = new CycleManager();
