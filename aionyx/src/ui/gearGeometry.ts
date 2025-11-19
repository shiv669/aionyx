/**
 * Gear Geometry Generator
 * Creates procedural gear geometry with teeth, hub, and spokes
 * Requirement 2.1: Digital gear representation with mechanical aesthetics
 */

import * as THREE from 'three';

export interface GearGeometryParams {
  radius: number;
  thickness: number;
  teethCount: number;
  toothHeight: number;
  toothWidth: number;
  hubRadius: number;
  spokeCount: number;
}

/**
 * Generate gear geometry with teeth, hub, and spokes
 */
export function createGearGeometry(params: GearGeometryParams): THREE.BufferGeometry {
  const {
    radius,
    thickness,
    teethCount,
    toothHeight,
    toothWidth,
    hubRadius,
    spokeCount,
  } = params;

  const geometry = new THREE.BufferGeometry();
  const vertices: number[] = [];
  const indices: number[] = [];
  const normals: number[] = [];

  // Generate gear profile (teeth pattern)
  const outerRadius = radius + toothHeight;
  const innerRadius = radius;
  const halfThickness = thickness / 2;

  // Create vertices for front and back faces
  const angleStep = (Math.PI * 2) / teethCount;
  const toothAngle = toothWidth / radius;

  // Generate tooth profile vertices
  for (let i = 0; i < teethCount; i++) {
    const baseAngle = i * angleStep;

    // Tooth valley (inner radius)
    const valleyStart = baseAngle - toothAngle / 2;
    const valleyEnd = baseAngle + toothAngle / 2;

    // Tooth peak (outer radius)
    const peakStart = baseAngle + toothAngle / 2;
    const peakEnd = baseAngle + angleStep - toothAngle / 2;

    // Valley start
    addRingVertices(vertices, innerRadius, valleyStart, halfThickness);
    // Tooth rise
    addRingVertices(vertices, outerRadius, peakStart, halfThickness);
    // Tooth peak
    addRingVertices(vertices, outerRadius, peakEnd, halfThickness);
    // Tooth fall
    addRingVertices(vertices, innerRadius, valleyEnd, halfThickness);
  }

  // Generate indices for gear body
  const toothVertices = teethCount * 4;
  for (let i = 0; i < toothVertices; i++) {
    const nextI = (i + 1) % toothVertices;
    
    // Front face
    indices.push(
      i * 2,
      nextI * 2,
      i * 2 + 1,
      nextI * 2,
      nextI * 2 + 1,
      i * 2 + 1
    );
  }

  // Add hub (center circle)
  const hubVertexStart = vertices.length / 3;
  const hubSegments = 32;
  for (let i = 0; i <= hubSegments; i++) {
    const angle = (i / hubSegments) * Math.PI * 2;
    const x = Math.cos(angle) * hubRadius;
    const z = Math.sin(angle) * hubRadius;
    
    // Front
    vertices.push(x, halfThickness, z);
    // Back
    vertices.push(x, -halfThickness, z);
  }

  // Hub indices
  for (let i = 0; i < hubSegments; i++) {
    const base = hubVertexStart + i * 2;
    const next = hubVertexStart + (i + 1) * 2;
    
    indices.push(base, next, base + 1);
    indices.push(next, next + 1, base + 1);
  }

  // Add spokes
  const spokeWidth = 0.1;
  const spokeAngleStep = (Math.PI * 2) / spokeCount;
  
  for (let i = 0; i < spokeCount; i++) {
    const angle = i * spokeAngleStep;
    const spokeVertexStart = vertices.length / 3;
    
    // Spoke from hub to inner radius
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const perpCos = Math.cos(angle + Math.PI / 2);
    const perpSin = Math.sin(angle + Math.PI / 2);
    
    // Inner edge
    vertices.push(
      cos * hubRadius + perpCos * spokeWidth, halfThickness, sin * hubRadius + perpSin * spokeWidth,
      cos * hubRadius - perpCos * spokeWidth, halfThickness, sin * hubRadius - perpSin * spokeWidth,
      cos * hubRadius + perpCos * spokeWidth, -halfThickness, sin * hubRadius + perpSin * spokeWidth,
      cos * hubRadius - perpCos * spokeWidth, -halfThickness, sin * hubRadius - perpSin * spokeWidth
    );
    
    // Outer edge
    vertices.push(
      cos * innerRadius + perpCos * spokeWidth, halfThickness, sin * innerRadius + perpSin * spokeWidth,
      cos * innerRadius - perpCos * spokeWidth, halfThickness, sin * innerRadius - perpSin * spokeWidth,
      cos * innerRadius + perpCos * spokeWidth, -halfThickness, sin * innerRadius + perpSin * spokeWidth,
      cos * innerRadius - perpCos * spokeWidth, -halfThickness, sin * innerRadius - perpSin * spokeWidth
    );
    
    // Spoke face indices
    const base = spokeVertexStart;
    indices.push(
      base, base + 4, base + 1,
      base + 1, base + 4, base + 5,
      base + 2, base + 3, base + 6,
      base + 3, base + 7, base + 6,
      base, base + 2, base + 4,
      base + 2, base + 6, base + 4,
      base + 1, base + 5, base + 3,
      base + 3, base + 5, base + 7
    );
  }

  // Calculate normals
  calculateNormals(vertices, indices, normals);

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);

  return geometry;
}

/**
 * Helper to add ring vertices at a given radius and angle
 */
function addRingVertices(
  vertices: number[],
  radius: number,
  angle: number,
  halfThickness: number
): void {
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  
  // Front face
  vertices.push(x, halfThickness, z);
  // Back face
  vertices.push(x, -halfThickness, z);
}

/**
 * Calculate normals for the geometry
 */
function calculateNormals(
  vertices: number[],
  indices: number[],
  normals: number[]
): void {
  // Initialize normals array
  for (let i = 0; i < vertices.length; i++) {
    normals.push(0);
  }

  // Calculate face normals and accumulate
  for (let i = 0; i < indices.length; i += 3) {
    const i1 = indices[i] * 3;
    const i2 = indices[i + 1] * 3;
    const i3 = indices[i + 2] * 3;

    const v1 = new THREE.Vector3(vertices[i1], vertices[i1 + 1], vertices[i1 + 2]);
    const v2 = new THREE.Vector3(vertices[i2], vertices[i2 + 1], vertices[i2 + 2]);
    const v3 = new THREE.Vector3(vertices[i3], vertices[i3 + 1], vertices[i3 + 2]);

    const edge1 = new THREE.Vector3().subVectors(v2, v1);
    const edge2 = new THREE.Vector3().subVectors(v3, v1);
    const normal = new THREE.Vector3().crossVectors(edge1, edge2).normalize();

    // Accumulate normals for each vertex
    normals[i1] += normal.x;
    normals[i1 + 1] += normal.y;
    normals[i1 + 2] += normal.z;

    normals[i2] += normal.x;
    normals[i2 + 1] += normal.y;
    normals[i2 + 2] += normal.z;

    normals[i3] += normal.x;
    normals[i3 + 1] += normal.y;
    normals[i3 + 2] += normal.z;
  }

  // Normalize all normals
  for (let i = 0; i < normals.length; i += 3) {
    const length = Math.sqrt(
      normals[i] * normals[i] +
      normals[i + 1] * normals[i + 1] +
      normals[i + 2] * normals[i + 2]
    );
    if (length > 0) {
      normals[i] /= length;
      normals[i + 1] /= length;
      normals[i + 2] /= length;
    }
  }
}

/**
 * Get default gear parameters based on size
 */
export function getDefaultGearParams(size: number): GearGeometryParams {
  return {
    radius: size * 0.8,
    thickness: size * 0.2,
    teethCount: Math.max(12, Math.floor(size * 8)),
    toothHeight: size * 0.15,
    toothWidth: 0.3,
    hubRadius: size * 0.25,
    spokeCount: 6,
  };
}
