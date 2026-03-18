import React from 'react';

export enum ShapeType {
  HEART = 'HEART',
  FLOWER = 'FLOWER',
  SATURN = 'SATURN',
  BUDDHA = 'BUDDHA', // Approximate meditating figure
  FIREWORKS = 'FIREWORKS',
  SPHERE = 'SPHERE',
  DNA = 'DNA',
  GALAXY = 'GALAXY',
  KNOT = 'KNOT'
}

export interface ParticleState {
  shape: ShapeType;
  color: string;
  particleCount: number;
  rotationSpeed: number;
  particleSize: number;
  showCameraFeed: boolean;
}

export type HandGestures = {
  pinch: number; // 0 to 1 (0 = closed, 1 = open)
  detected: boolean;
  gestureState?: 'CLOSED' | 'OPENING' | 'OPEN' | 'CLOSING';
  rawDistance?: number;
};
