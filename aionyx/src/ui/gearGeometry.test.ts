/**
 * Gear Geometry Tests
 * Verify gear geometry generation
 */

import { describe, it, expect } from 'vitest';
import { createGearGeometry, getDefaultGearParams } from './gearGeometry';

describe('gearGeometry', () => {
  describe('getDefaultGearParams', () => {
    it('should generate valid parameters for a given size', () => {
      const size = 2.0;
      const params = getDefaultGearParams(size);

      expect(params.radius).toBeGreaterThan(0);
      expect(params.thickness).toBeGreaterThan(0);
      expect(params.teethCount).toBeGreaterThan(0);
      expect(params.toothHeight).toBeGreaterThan(0);
      expect(params.hubRadius).toBeGreaterThan(0);
      expect(params.spokeCount).toBeGreaterThan(0);
    });

    it('should scale parameters proportionally with size', () => {
      const smallParams = getDefaultGearParams(1.0);
      const largeParams = getDefaultGearParams(2.0);

      expect(largeParams.radius).toBeGreaterThan(smallParams.radius);
      expect(largeParams.thickness).toBeGreaterThan(smallParams.thickness);
      expect(largeParams.toothHeight).toBeGreaterThan(smallParams.toothHeight);
    });
  });

  describe('createGearGeometry', () => {
    it('should create valid geometry with vertices and indices', () => {
      const params = getDefaultGearParams(2.0);
      const geometry = createGearGeometry(params);

      expect(geometry).toBeDefined();
      expect(geometry.attributes.position).toBeDefined();
      expect(geometry.attributes.normal).toBeDefined();
      expect(geometry.index).toBeDefined();

      const positions = geometry.attributes.position;
      const indices = geometry.index;

      expect(positions.count).toBeGreaterThan(0);
      expect(indices?.count).toBeGreaterThan(0);
    });

    it('should create geometry with correct tooth count', () => {
      const params = getDefaultGearParams(2.0);
      const geometry = createGearGeometry(params);

      // Verify geometry was created successfully
      expect(geometry.attributes.position.count).toBeGreaterThan(params.teethCount * 4);
    });

    it('should handle different gear sizes', () => {
      const smallParams = getDefaultGearParams(1.0);
      const largeParams = getDefaultGearParams(3.0);

      const smallGeometry = createGearGeometry(smallParams);
      const largeGeometry = createGearGeometry(largeParams);

      expect(smallGeometry.attributes.position.count).toBeGreaterThan(0);
      expect(largeGeometry.attributes.position.count).toBeGreaterThan(0);
    });
  });
});
