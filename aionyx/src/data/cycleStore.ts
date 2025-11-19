/**
 * IndexedDB persistence layer for cycles
 * Requirement 1.5: Persist cycle configuration for future sessions
 */

import { openDB, type IDBPDatabase } from 'idb';
import type { Cycle, CycleRecord, HistoricalDataPoint } from '../types';

const DB_NAME = 'aionyx-db';
const DB_VERSION = 1;
const CYCLES_STORE = 'cycles';
const HISTORICAL_DATA_STORE = 'historical-data';

// LRU eviction configuration
const MAX_HISTORICAL_POINTS = 10000;
const EVICTION_BATCH_SIZE = 1000;

export interface CycleStoreError {
  type: 'quota_exceeded' | 'corrupted_storage' | 'not_found' | 'unknown';
  message: string;
  originalError?: Error;
}

/**
 * Initialize the IndexedDB database with schema
 */
async function initDB(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Create cycles store with indexes
      if (!db.objectStoreNames.contains(CYCLES_STORE)) {
        const cycleStore = db.createObjectStore(CYCLES_STORE, { keyPath: 'id' });
        cycleStore.createIndex('mode', 'mode', { unique: false });
        cycleStore.createIndex('category', 'category', { unique: false });
        cycleStore.createIndex('createdAt', 'createdAt', { unique: false });
        cycleStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }

      // Create historical data store with compound index
      if (!db.objectStoreNames.contains(HISTORICAL_DATA_STORE)) {
        const histStore = db.createObjectStore(HISTORICAL_DATA_STORE, { 
          autoIncrement: true 
        });
        histStore.createIndex('cycleId', 'cycleId', { unique: false });
        histStore.createIndex('timestamp', 'timestamp', { unique: false });
        histStore.createIndex('cycleId_timestamp', ['cycleId', 'timestamp'], { 
          unique: false 
        });
      }
    },
  });
}

/**
 * Convert a Cycle to a CycleRecord for storage
 */
function cycleToRecord(cycle: Cycle, mode: 'ancient' | 'modern' = 'modern'): CycleRecord {
  const now = Date.now();
  return {
    ...cycle,
    createdAt: now,
    updatedAt: now,
    mode,
  };
}

/**
 * Convert a CycleRecord back to a Cycle
 */
function recordToCycle(record: CycleRecord): Cycle {
  const { createdAt, updatedAt, mode, ...cycle } = record;
  return cycle;
}

/**
 * Create a new cycle in the database
 * @throws CycleStoreError if storage fails
 */
export async function createCycleInDB(
  cycle: Cycle, 
  mode: 'ancient' | 'modern' = 'modern'
): Promise<CycleRecord> {
  try {
    const db = await initDB();
    const record = cycleToRecord(cycle, mode);
    await db.put(CYCLES_STORE, record);
    return record;
  } catch (error) {
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      throw {
        type: 'quota_exceeded',
        message: 'Storage quota exceeded. Please delete old cycles or clear historical data.',
        originalError: error,
      } as CycleStoreError;
    }
    throw {
      type: 'unknown',
      message: 'Failed to create cycle in database',
      originalError: error as Error,
    } as CycleStoreError;
  }
}

/**
 * Read a cycle from the database by ID
 * @throws CycleStoreError if cycle not found or read fails
 */
export async function readCycleFromDB(id: string): Promise<Cycle> {
  try {
    const db = await initDB();
    const record = await db.get(CYCLES_STORE, id);
    
    if (!record) {
      throw {
        type: 'not_found',
        message: `Cycle with id ${id} not found`,
      } as CycleStoreError;
    }
    
    return recordToCycle(record);
  } catch (error) {
    if ((error as CycleStoreError).type === 'not_found') {
      throw error;
    }
    throw {
      type: 'corrupted_storage',
      message: 'Failed to read cycle from database',
      originalError: error as Error,
    } as CycleStoreError;
  }
}

/**
 * Update an existing cycle in the database
 * @throws CycleStoreError if update fails
 */
export async function updateCycleInDB(cycle: Cycle): Promise<CycleRecord> {
  try {
    const db = await initDB();
    
    // Get existing record to preserve createdAt and mode
    const existing = await db.get(CYCLES_STORE, cycle.id);
    
    if (!existing) {
      throw {
        type: 'not_found',
        message: `Cycle with id ${cycle.id} not found`,
      } as CycleStoreError;
    }
    
    const record: CycleRecord = {
      ...cycle,
      createdAt: existing.createdAt,
      updatedAt: Date.now(),
      mode: existing.mode,
    };
    
    await db.put(CYCLES_STORE, record);
    return record;
  } catch (error) {
    if ((error as CycleStoreError).type === 'not_found') {
      throw error;
    }
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      throw {
        type: 'quota_exceeded',
        message: 'Storage quota exceeded',
        originalError: error,
      } as CycleStoreError;
    }
    throw {
      type: 'unknown',
      message: 'Failed to update cycle in database',
      originalError: error as Error,
    } as CycleStoreError;
  }
}

/**
 * Delete a cycle from the database
 * @throws CycleStoreError if deletion fails
 */
export async function deleteCycleFromDB(id: string): Promise<void> {
  try {
    const db = await initDB();
    await db.delete(CYCLES_STORE, id);
  } catch (error) {
    throw {
      type: 'unknown',
      message: 'Failed to delete cycle from database',
      originalError: error as Error,
    } as CycleStoreError;
  }
}

/**
 * List all cycles, optionally filtered by mode
 */
export async function listCycles(mode?: 'ancient' | 'modern'): Promise<Cycle[]> {
  try {
    const db = await initDB();
    
    let records: CycleRecord[];
    if (mode) {
      records = await db.getAllFromIndex(CYCLES_STORE, 'mode', mode);
    } else {
      records = await db.getAll(CYCLES_STORE);
    }
    
    return records.map(recordToCycle);
  } catch (error) {
    throw {
      type: 'corrupted_storage',
      message: 'Failed to list cycles from database',
      originalError: error as Error,
    } as CycleStoreError;
  }
}

/**
 * Add a historical data point
 * Implements LRU eviction when storage limit is reached
 */
export async function addHistoricalDataPoint(
  point: HistoricalDataPoint
): Promise<void> {
  try {
    const db = await initDB();
    
    // Check if we need to evict old data
    const count = await db.count(HISTORICAL_DATA_STORE);
    if (count >= MAX_HISTORICAL_POINTS) {
      await evictOldHistoricalData(db);
    }
    
    await db.add(HISTORICAL_DATA_STORE, point);
  } catch (error) {
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      // Try aggressive eviction
      const db = await initDB();
      await evictOldHistoricalData(db, EVICTION_BATCH_SIZE * 2);
      
      // Retry the add
      try {
        await db.add(HISTORICAL_DATA_STORE, point);
      } catch (retryError) {
        throw {
          type: 'quota_exceeded',
          message: 'Storage quota exceeded even after eviction',
          originalError: retryError as Error,
        } as CycleStoreError;
      }
    } else {
      throw {
        type: 'unknown',
        message: 'Failed to add historical data point',
        originalError: error as Error,
      } as CycleStoreError;
    }
  }
}

/**
 * Evict oldest historical data points (LRU eviction)
 */
async function evictOldHistoricalData(
  db: IDBPDatabase, 
  count: number = EVICTION_BATCH_SIZE
): Promise<void> {
  const tx = db.transaction(HISTORICAL_DATA_STORE, 'readwrite');
  const store = tx.objectStore(HISTORICAL_DATA_STORE);
  const index = store.index('timestamp');
  
  let cursor = await index.openCursor();
  let evicted = 0;
  
  while (cursor && evicted < count) {
    await cursor.delete();
    evicted++;
    cursor = await cursor.continue();
  }
  
  await tx.done;
}

/**
 * Get historical data for a cycle
 */
export async function getHistoricalData(
  cycleId: string,
  startTime?: number,
  endTime?: number
): Promise<HistoricalDataPoint[]> {
  try {
    const db = await initDB();
    const index = db.transaction(HISTORICAL_DATA_STORE).store.index('cycleId');
    const points = await index.getAll(cycleId);
    
    // Filter by time range if provided
    if (startTime !== undefined || endTime !== undefined) {
      return points.filter(point => {
        if (startTime !== undefined && point.timestamp < startTime) return false;
        if (endTime !== undefined && point.timestamp > endTime) return false;
        return true;
      });
    }
    
    return points;
  } catch (error) {
    throw {
      type: 'unknown',
      message: 'Failed to get historical data',
      originalError: error as Error,
    } as CycleStoreError;
  }
}

/**
 * Clear all data from the database (for testing or reset)
 */
export async function clearAllData(): Promise<void> {
  try {
    const db = await initDB();
    await db.clear(CYCLES_STORE);
    await db.clear(HISTORICAL_DATA_STORE);
  } catch (error) {
    throw {
      type: 'unknown',
      message: 'Failed to clear database',
      originalError: error as Error,
    } as CycleStoreError;
  }
}
