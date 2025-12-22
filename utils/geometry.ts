import { ShapeType } from '../types';
import * as THREE from 'three';

const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;

export const generateParticles = (count: number, shape: ShapeType): Float32Array => {
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    let x = 0, y = 0, z = 0;
    const idx = i * 3;

    switch (shape) {
      case ShapeType.HEART: {
        // Parametric Heart
        const t = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()); 
        let hx = 16 * Math.pow(Math.sin(t), 3);
        let hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        x = hx * 0.15 * r + (Math.random() - 0.5) * 0.5;
        y = hy * 0.15 * r + (Math.random() - 0.5) * 0.5;
        z = (Math.random() - 0.5) * 2 * r;
        break;
      }
      
      case ShapeType.FLOWER: {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const petal = Math.abs(Math.cos(3 * theta)) + 0.5;
        const r = 3 * petal * Math.random();
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.sin(phi) * Math.sin(theta);
        z = (r * Math.cos(phi)) * 0.2; 
        break;
      }

      case ShapeType.SATURN: {
        const isRing = Math.random() > 0.3;
        if (isRing) {
          // Ring - Further reduced size
          const angle = Math.random() * Math.PI * 2;
          const dist = randomRange(2.0, 3.5); // Was 2.5-4.5
          x = Math.cos(angle) * dist;
          z = Math.sin(angle) * dist;
          y = (Math.random() - 0.5) * 0.15;
        } else {
          // Planet - Further reduced size
          const r = 1.4 * Math.cbrt(Math.random()); // Was 1.8
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          x = r * Math.sin(phi) * Math.cos(theta);
          y = r * Math.sin(phi) * Math.sin(theta);
          z = r * Math.cos(phi);
        }
        // Tilt Saturn
        const tilt = Math.PI / 6;
        const oldX = x;
        x = oldX * Math.cos(tilt) - y * Math.sin(tilt);
        y = oldX * Math.sin(tilt) + y * Math.cos(tilt);
        break;
      }

      case ShapeType.BUDDHA: {
        const r = Math.random();
        if (r < 0.3) {
          const angle = Math.random() * Math.PI * 2;
          const dist = randomRange(0, 3);
          x = Math.cos(angle) * dist;
          y = -2 + (Math.random() * 0.5);
          z = Math.sin(angle) * dist * 0.6;
        } else if (r < 0.7) {
          const h = randomRange(-1.5, 1);
          const width = 1.5 - (h + 1.5) * 0.4;
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.random() * width;
          x = Math.cos(angle) * dist;
          y = h;
          z = Math.sin(angle) * dist * 0.8;
        } else {
          const rad = 0.8;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const dist = rad * Math.cbrt(Math.random());
          x = dist * Math.sin(phi) * Math.cos(theta);
          y = 1.8 + dist * Math.sin(phi) * Math.sin(theta);
          z = dist * Math.cos(phi);
        }
        break;
      }

      case ShapeType.DNA: {
        const t = randomRange(-5, 5) * Math.PI; 
        const strand = Math.random() > 0.5 ? 0 : Math.PI;
        const radius = 1.5;
        x = radius * Math.cos(t + strand);
        z = radius * Math.sin(t + strand);
        y = t * 0.5;
        x += (Math.random() - 0.5) * 0.5;
        z += (Math.random() - 0.5) * 0.5;
        y += (Math.random() - 0.5) * 0.2;
        break;
      }

      case ShapeType.GALAXY: {
        const arms = 3;
        const armIndex = Math.floor(Math.random() * arms);
        const r = Math.random(); 
        const angle = r * Math.PI * 4 + (armIndex * (Math.PI * 2) / arms);
        const dist = r * 5; 
        x = Math.cos(angle) * dist;
        z = Math.sin(angle) * dist;
        y = (Math.random() - 0.5) * (1 - r) * 1.5;
        x += (Math.random() - 0.5) * 0.5;
        z += (Math.random() - 0.5) * 0.5;
        break;
      }

      case ShapeType.KNOT: {
        const t = Math.random() * Math.PI * 2 * 3;
        const tubeRadius = 0.8;
        const r = 2 + Math.cos(3 * t);
        let kx = r * Math.cos(2 * t);
        let ky = r * Math.sin(2 * t);
        let kz = Math.sin(3 * t);
        const theta = Math.random() * Math.PI * 2;
        const rad = Math.random() * tubeRadius;
        x = kx + (Math.random()-0.5) * tubeRadius;
        y = ky + (Math.random()-0.5) * tubeRadius;
        z = kz * 1.5 + (Math.random()-0.5) * tubeRadius;
        break;
      }

      case ShapeType.FIREWORKS: {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const dist = Math.random() > 0.8 ? randomRange(0, 5) : randomRange(4, 5);
        x = dist * Math.sin(phi) * Math.cos(theta);
        y = dist * Math.sin(phi) * Math.sin(theta);
        z = dist * Math.cos(phi);
        break;
      }

      default: // SPHERE
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const dist = 3 * Math.cbrt(Math.random());
        x = dist * Math.sin(phi) * Math.cos(theta);
        y = dist * Math.sin(phi) * Math.sin(theta);
        z = dist * Math.cos(phi);
        break;
    }

    positions[idx] = x;
    positions[idx + 1] = y;
    positions[idx + 2] = z;
  }

  return positions;
};