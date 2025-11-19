/**
 * Gear type definitions for visual representation of cycles
 * Requirement 1.4: Each cycle generates a corresponding digital gear
 */

export interface DigitalGear {
  id: string; // Corresponds to cycle ID
  cycleId: string;
  size: number; // Proportional to cycle period
  color: string; // From cycle color
  rotationAngle: number; // Current rotation in degrees (0-360)
  position: { x: number; y: number; z: number };
  metadata: {
    cycleName: string;
    period: number;
    category: string;
  };
}
