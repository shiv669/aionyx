/**
 * Alignment detection system for Aionyx cycles
 * Detects when multiple cycles synchronize and calculates alignment strength
 * 
 * Requirements: 3.5, 4.1, 4.4
 */

import type { Cycle, Alignment } from '../types/cycle';
import { calculatePhase } from './phaseCalculator';

/**
 * Detect alignments between cycles at a given timestamp
 * 
 * An alignment occurs when multiple cycles have phases within a threshold distance.
 * Alignment strength is calculated based on the influence weights of aligned cycles.
 * Alignments are classified as constructive (phases near 0 or 1) or destructive (phases near 0.5).
 * 
 * @param cycles - Array of cycles to check for alignments
 * @param timestamp - Unix timestamp in milliseconds
 * @param threshold - Maximum phase difference to consider aligned (0-0.5 range, default 0.1)
 * @returns Array of detected alignments
 * 
 * Requirements: 3.5, 4.1, 4.4
 */
export function detectAlignments(
  cycles: Cycle[],
  timestamp: number,
  threshold: number = 0.1
): Alignment[] {
  if (cycles.length < 2) {
    return [];
  }

  // Calculate phases for all cycles
  const cyclePhases = cycles.map(cycle => ({
    cycle,
    phase: calculatePhase(cycle, timestamp)
  }));

  const alignments: Alignment[] = [];

  // Check all pairs and groups of cycles for alignment
  // We'll use a greedy approach: find the largest groups of aligned cycles
  const processed = new Set<string>();

  for (let i = 0; i < cyclePhases.length; i++) {
    if (processed.has(cyclePhases[i].cycle.id)) continue;

    const alignedGroup: typeof cyclePhases = [cyclePhases[i]];
    const basePhase = cyclePhases[i].phase;

    // Find all cycles that align with this base cycle
    for (let j = i + 1; j < cyclePhases.length; j++) {
      if (processed.has(cyclePhases[j].cycle.id)) continue;

      const phaseDiff = calculatePhaseDifference(basePhase, cyclePhases[j].phase);
      
      if (phaseDiff <= threshold) {
        alignedGroup.push(cyclePhases[j]);
      }
    }

    // Only create alignment if we have at least 2 cycles
    if (alignedGroup.length >= 2) {
      // Mark all cycles in this group as processed
      alignedGroup.forEach(item => processed.add(item.cycle.id));

      // Calculate alignment strength based on influence weights
      const strength = calculateAlignmentStrength(alignedGroup.map(item => item.cycle));

      // Classify alignment type based on average phase
      const avgPhase = alignedGroup.reduce((sum, item) => sum + item.phase, 0) / alignedGroup.length;
      const type = classifyAlignmentType(avgPhase);

      alignments.push({
        cycleIds: alignedGroup.map(item => item.cycle.id),
        timestamp,
        strength,
        type
      });
    }
  }

  return alignments;
}

/**
 * Calculate the minimum phase difference between two phases
 * Accounts for circular nature of phases (0 and 1 are adjacent)
 * 
 * @param phase1 - First phase (0-1)
 * @param phase2 - Second phase (0-1)
 * @returns Minimum phase difference (0-0.5)
 */
function calculatePhaseDifference(phase1: number, phase2: number): number {
  const diff = Math.abs(phase1 - phase2);
  // Account for wrap-around: difference between 0.9 and 0.1 is 0.2, not 0.8
  return Math.min(diff, 1 - diff);
}

/**
 * Calculate alignment strength based on cycle influence weights
 * Strength is the average of influence weights of all aligned cycles
 * 
 * @param cycles - Array of aligned cycles
 * @returns Alignment strength (0-1)
 */
function calculateAlignmentStrength(cycles: Cycle[]): number {
  if (cycles.length === 0) return 0;
  
  const totalWeight = cycles.reduce((sum, cycle) => sum + cycle.influenceWeight, 0);
  return totalWeight / cycles.length;
}

/**
 * Classify alignment as constructive or destructive based on phase
 * 
 * Constructive: phases near 0 or 1 (peaks aligned)
 * Destructive: phases near 0.5 (peaks opposed)
 * 
 * @param phase - Average phase of aligned cycles (0-1)
 * @returns Alignment type
 */
function classifyAlignmentType(phase: number): 'constructive' | 'destructive' {
  // Normalize phase to 0-0.5 range (distance from nearest peak)
  const distanceFromPeak = Math.min(phase, 1 - phase);
  
  // If closer to 0 or 1 than to 0.5, it's constructive
  return distanceFromPeak < 0.25 ? 'constructive' : 'destructive';
}

/**
 * Alignment notification callback type
 */
export type AlignmentNotificationCallback = (alignment: Alignment) => void;

/**
 * Simple alignment notification system
 * Allows subscribing to alignment events
 */
export class AlignmentNotifier {
  private listeners: AlignmentNotificationCallback[] = [];

  /**
   * Subscribe to alignment notifications
   * 
   * @param callback - Function to call when alignment is detected
   * @returns Unsubscribe function
   */
  subscribe(callback: AlignmentNotificationCallback): () => void {
    this.listeners.push(callback);
    
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  /**
   * Notify all subscribers of a new alignment
   * 
   * @param alignment - The detected alignment
   */
  notify(alignment: Alignment): void {
    this.listeners.forEach(listener => {
      try {
        listener(alignment);
      } catch (error) {
        console.error('Error in alignment notification listener:', error);
      }
    });
  }

  /**
   * Notify all subscribers of multiple alignments
   * 
   * @param alignments - Array of detected alignments
   */
  notifyAll(alignments: Alignment[]): void {
    alignments.forEach(alignment => this.notify(alignment));
  }

  /**
   * Clear all subscribers
   */
  clear(): void {
    this.listeners = [];
  }

  /**
   * Get number of active subscribers
   */
  get subscriberCount(): number {
    return this.listeners.length;
  }
}
