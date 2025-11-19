/**
 * Forecast combination engine for Aionyx
 * Combines multiple cycles into unified forecasts with confidence scoring
 */

import type { Cycle, TimeRange, ForecastResult, Prediction } from '../types/cycle';
import { calculatePhase } from './phaseCalculator';

/**
 * Normalize time scales for cycles with different periods
 * Returns a normalized weight that accounts for period differences
 * 
 * @param cycle - The cycle to normalize
 * @param allCycles - All cycles being combined
 * @returns Normalized weight factor
 * 
 * Requirements: 8.2
 */
export function normalizePeriod(cycle: Cycle, allCycles: Cycle[]): number {
  // Find the range of periods
  const periods = allCycles.map(c => c.period);
  const minPeriod = Math.min(...periods);
  const maxPeriod = Math.max(...periods);
  
  // Avoid division by zero if all periods are the same
  if (maxPeriod === minPeriod) {
    return 1.0;
  }
  
  // Normalize to 0-1 range, where shorter periods get higher normalization factors
  // This ensures that cycles with different time scales contribute proportionally
  const normalizedPosition = (cycle.period - minPeriod) / (maxPeriod - minPeriod);
  
  // Return a factor between 0.5 and 1.0 to avoid over-penalizing long-period cycles
  return 0.5 + (0.5 * (1 - normalizedPosition));
}

/**
 * Calculate phase interference between cycles
 * Determines if cycles are constructively or destructively interfering
 * 
 * @param phases - Array of phase values (0-1) for all cycles
 * @returns Interference value: positive for constructive, negative for destructive
 * 
 * Requirements: 8.3
 */
export function calculatePhaseInterference(phases: number[]): number {
  if (phases.length === 0) {
    return 0;
  }
  
  if (phases.length === 1) {
    return phases[0];
  }
  
  // Convert phases to vectors on unit circle and sum them
  let sumX = 0;
  let sumY = 0;
  
  for (const phase of phases) {
    const angle = phase * 2 * Math.PI;
    sumX += Math.cos(angle);
    sumY += Math.sin(angle);
  }
  
  // Calculate the magnitude of the resultant vector
  const magnitude = Math.sqrt(sumX * sumX + sumY * sumY);
  
  // Normalize by number of cycles to get interference in range [-1, 1]
  // Positive values indicate constructive interference (aligned)
  // Negative values indicate destructive interference (opposing)
  const normalizedMagnitude = magnitude / phases.length;
  
  // Determine if interference is constructive or destructive
  // If phases are aligned (all similar), magnitude approaches number of cycles
  // If phases are opposing, magnitude approaches 0
  // Return positive for constructive, negative for destructive
  const avgPhase = phases.reduce((sum, p) => sum + p, 0) / phases.length;
  const phaseVariance = phases.reduce((sum, p) => sum + Math.pow(p - avgPhase, 2), 0) / phases.length;
  
  // Low variance means constructive interference
  // High variance means destructive interference
  return phaseVariance < 0.1 ? normalizedMagnitude : -normalizedMagnitude;
}

/**
 * Calculate confidence score based on data quality
 * 
 * @param cycles - Cycles contributing to the forecast
 * @returns Confidence score (0-1)
 * 
 * Requirements: 8.4
 */
export function calculateConfidence(cycles: Cycle[]): number {
  if (cycles.length === 0) {
    return 0;
  }
  
  let totalQuality = 0;
  
  for (const cycle of cycles) {
    // Base quality on data source type
    let sourceQuality = 0;
    
    switch (cycle.dataSource.type) {
      case 'mcp':
        // MCP data is highest quality (real-time, external)
        sourceQuality = 1.0;
        break;
      case 'manual':
        // Manual data is medium quality
        sourceQuality = 0.7;
        break;
      case 'computed':
        // Computed data is lower quality (derived)
        sourceQuality = 0.5;
        break;
    }
    
    // Weight by influence weight
    totalQuality += sourceQuality * cycle.influenceWeight;
  }
  
  // Normalize by sum of influence weights
  const totalInfluence = cycles.reduce((sum, c) => sum + c.influenceWeight, 0);
  
  if (totalInfluence === 0) {
    return 0;
  }
  
  return totalQuality / totalInfluence;
}

/**
 * Combine multiple cycles into a unified forecast
 * 
 * @param cycles - Array of cycles to combine
 * @param timeRange - Time range for the forecast
 * @returns Unified forecast result with predictions and confidence
 * 
 * Requirements: 8.1, 8.2, 8.3, 8.4
 */
export function combineForecast(
  cycles: Cycle[],
  timeRange: TimeRange
): ForecastResult {
  if (cycles.length === 0) {
    return {
      timeRange,
      predictions: [],
      confidence: 0,
      contributingCycles: []
    };
  }
  
  // Calculate overall confidence based on data quality
  const confidence = calculateConfidence(cycles);
  
  // Generate predictions at regular intervals
  const numPredictions = 10; // Generate 10 prediction points
  const timeStep = (timeRange.end - timeRange.start) / (numPredictions - 1);
  const predictions: Prediction[] = [];
  
  for (let i = 0; i < numPredictions; i++) {
    const timestamp = timeRange.start + (i * timeStep);
    
    // Calculate phases for all cycles at this timestamp
    const phases = cycles.map(cycle => calculatePhase(cycle, timestamp));
    
    // Calculate period normalization factors
    const normalizationFactors = cycles.map(cycle => normalizePeriod(cycle, cycles));
    
    // Calculate weighted sum of cycle values
    let weightedSum = 0;
    let totalWeight = 0;
    
    for (let j = 0; j < cycles.length; j++) {
      const cycle = cycles[j];
      const phase = phases[j];
      const normFactor = normalizationFactors[j];
      
      // Convert phase to value using sine wave
      const cycleValue = (Math.sin(phase * 2 * Math.PI) + 1) / 2;
      
      // Weight by influence and normalization factor
      const weight = cycle.influenceWeight * normFactor;
      weightedSum += cycleValue * weight;
      totalWeight += weight;
    }
    
    // Normalize the combined value
    const combinedValue = totalWeight > 0 ? weightedSum / totalWeight : 0;
    
    // Calculate phase interference for this timestamp
    const interference = calculatePhaseInterference(phases);
    
    // Adjust value based on interference
    // Constructive interference amplifies, destructive dampens
    const adjustedValue = Math.max(0, Math.min(1, combinedValue * (1 + interference * 0.2)));
    
    predictions.push({
      timestamp,
      value: adjustedValue,
      confidence,
      explanation: `Combined forecast from ${cycles.length} cycle(s) with ${interference > 0 ? 'constructive' : 'destructive'} interference`
    });
  }
  
  return {
    timeRange,
    predictions,
    confidence,
    contributingCycles: cycles.map(c => c.id)
  };
}
