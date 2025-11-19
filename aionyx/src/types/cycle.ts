/**
 * Core type definitions for Aionyx cycle system
 */

export type CycleCategory = 
  | 'astronomical'
  | 'financial'
  | 'climate'
  | 'biological'
  | 'energy'
  | 'custom';

export interface DataSource {
  type: 'manual' | 'mcp' | 'computed';
  mcpModuleId?: string;
  manualValues?: number[];
  updateFrequency?: number; // in seconds
}

export interface Cycle {
  id: string;
  name: string;
  period: number; // in days
  phaseOffset: number; // 0-1 representing position in cycle
  influenceWeight: number; // 0-1 importance factor
  dataSource: DataSource;
  color: string; // for UI visualization
  category: CycleCategory;
  metadata: Record<string, any>;
}

export interface CycleState {
  cycleId: string;
  phase: number; // 0-1
  rotationAngle: number; // 0-360 degrees
  value: number; // normalized cycle value at this time
}

export interface Alignment {
  cycleIds: string[];
  timestamp: number;
  strength: number; // 0-1 based on influence weights
  type: 'constructive' | 'destructive';
}

export interface TimeRange {
  start: number;
  end: number;
}

export interface Prediction {
  timestamp: number;
  value: number;
  confidence: number;
  explanation: string;
}

export interface ForecastResult {
  timeRange: TimeRange;
  predictions: Prediction[];
  confidence: number;
  contributingCycles: string[];
}

export interface CycleRecord extends Cycle {
  createdAt: number;
  updatedAt: number;
  mode: 'ancient' | 'modern';
}

export interface HistoricalDataPoint {
  cycleId: string;
  timestamp: number;
  value: number;
  source: 'mcp' | 'manual' | 'computed';
}

export interface AlignmentRecord {
  id: string;
  cycleIds: string[];
  timestamp: number;
  strength: number;
  type: 'constructive' | 'destructive';
  forecastAccuracy?: number;
  notes?: string;
}
