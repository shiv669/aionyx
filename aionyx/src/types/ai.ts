/**
 * Type definitions for AI Insight Engine
 */

import type { Cycle, CycleState, Alignment } from './cycle';

export interface Insight {
  type: 'pattern' | 'anomaly' | 'prediction' | 'explanation';
  title: string;
  description: string;
  confidence: number;
  relevantCycles: string[];
  timestamp: number;
}

export interface Anomaly {
  cycleId: string;
  timestamp: number;
  expectedValue: number;
  actualValue: number;
  deviation: number;
  explanation: string;
}

export interface AlignmentPrediction {
  alignment: Alignment;
  probability: number;
  explanation: string;
  impactAssessment: string;
}

export interface HistoricalData {
  [cycleId: string]: Array<{
    timestamp: number;
    value: number;
  }>;
}

export interface AIInsightEngine {
  // Analyze current cycle patterns
  analyzePatterns(
    cycles: Cycle[], 
    states: CycleState[], 
    historicalData: HistoricalData
  ): Promise<Insight[]>;
  
  // Detect anomalies
  detectAnomalies(
    cycle: Cycle, 
    expectedValue: number, 
    actualValue: number
  ): Promise<Anomaly | null>;
  
  // Generate explanation for alignment
  explainAlignment(alignment: Alignment): Promise<string>;
  
  // Predict next major alignment
  predictNextAlignment(
    cycles: Cycle[], 
    currentTime: number
  ): Promise<AlignmentPrediction>;
}
