import React, { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ParticleState, ShapeType } from '../types';
import { generateParticles } from '../utils/geometry';

// Type augmentation for React Three Fiber elements
// Covers both global JSX (older React types) and React.JSX (newer React types)
declare global {
  namespace JSX {
    interface IntrinsicElements {
      points: any;
      bufferGeometry: any;
      bufferAttribute: any;
      pointsMaterial: any;
      ambientLight: any;
      color: any;
    }
  }
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      points: any;
      bufferGeometry: any;
      bufferAttribute: any;
      pointsMaterial: any;
      ambientLight: any;
      color: any;
    }
  }
}

interface ParticleSceneProps {
  particleState: ParticleState;
  gestureRef: React.MutableRefObject<{ pinch: number; detected: boolean }>;
}

const Particles: React.FC<{ 
  shape: ShapeType; 
  count: number; 
  color: string;
  rotationSpeed: number;
  particleSize: number;
  gestureRef: React.MutableRefObject<{ pinch: number; detected: boolean }>;
}> = ({ shape, count, color, rotationSpeed, particleSize, gestureRef }) => {
  const mesh = useRef<THREE.Points>(null);
  
  // Track current visual scale for physics-based smoothing
  const currentScaleRef = useRef(1);
  // Track smoothed input to filter hand jitter
  const smoothedPinchRef = useRef(0.5);
  
  // Target positions for the current shape
  const targetPositions = useMemo(() => {
    return generateParticles(count, shape);
  }, [shape, count]);

  // Current positions (for shape morphing)
  const currentPositions = useMemo(() => {
    return new Float32Array(count * 3);
  }, [count]);

  // Initialize current positions
  useEffect(() => {
    if (mesh.current) {
        for(let i=0; i<count*3; i++) {
            currentPositions[i] = (Math.random() - 0.5) * 0.1;
        }
    }
  }, [count, currentPositions]);

  useFrame((state, delta) => {
    if (!mesh.current) return;

    const { pinch, detected } = gestureRef.current;
    
    // --- 1. Input Smoothing (Low-pass filter) ---
    // Filters out high-frequency noise from hand tracking (jitter)
    if (detected) {
        // 6.0 * delta means it catches up to real hand pos in ~1/6th of a second
        // Good balance between responsiveness and smoothness
        smoothedPinchRef.current = THREE.MathUtils.lerp(smoothedPinchRef.current, pinch, 6.0 * delta);
    }
    
    // --- 2. Calculate Target Scale ---
    // If not detected, target is 1.0 (default state).
    // If detected, map smoothed pinch (0..1) to scale (0.5..2.0)
    const targetScale = detected ? 0.5 + (smoothedPinchRef.current * 1.5) : 1.0;

    // --- 3. Output Damping (Physics/Mass) ---
    // Applies a heavy dampening to the final visual scale change.
    // 2.5 * delta is slow and heavy, giving it a premium, fluid feel.
    const scaleLerpSpeed = 2.5 * delta;
    currentScaleRef.current = THREE.MathUtils.lerp(currentScaleRef.current, targetScale, scaleLerpSpeed);
    
    const visualScale = currentScaleRef.current;

    // --- 4. Shape Morphing Speed ---
    const morphLerpSpeed = 3.0 * delta;

    // --- 5. Idle Noise ---
    // Subtle breathing/floating effect
    const noiseAmplitude = detected ? (1 - smoothedPinchRef.current) * 0.02 : 0.008;
    const time = state.clock.elapsedTime;

    // Access geometry attributes
    const positions = mesh.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      
      // Target coordinates
      const tx = targetPositions[idx];
      const ty = targetPositions[idx + 1];
      const tz = targetPositions[idx + 2];

      // Interpolate internal state towards target shape
      currentPositions[idx] += (tx - currentPositions[idx]) * morphLerpSpeed;
      currentPositions[idx + 1] += (ty - currentPositions[idx + 1]) * morphLerpSpeed;
      currentPositions[idx + 2] += (tz - currentPositions[idx + 2]) * morphLerpSpeed;

      // Apply scale and noise to final render position
      const noiseX = Math.sin(time * 2.1 + i) * noiseAmplitude;
      const noiseY = Math.cos(time * 2.5 + i) * noiseAmplitude;
      const noiseZ = Math.sin(time * 3.0 + i) * noiseAmplitude;

      positions[idx] = currentPositions[idx] * visualScale + noiseX;
      positions[idx + 1] = currentPositions[idx + 1] * visualScale + noiseY;
      positions[idx + 2] = currentPositions[idx + 2] * visualScale + noiseZ;
    }

    mesh.current.geometry.attributes.position.needsUpdate = true;
    
    // Rotate system
    mesh.current.rotation.y += delta * rotationSpeed;
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={new Float32Array(count * 3)}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={particleSize}
        color={color}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        transparent={true}
        opacity={0.8}
      />
    </points>
  );
};

const ParticleScene: React.FC<ParticleSceneProps> = ({ particleState, gestureRef }) => {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#050505'] as const} />
        <ambientLight intensity={0.5} />
        <Particles 
          shape={particleState.shape} 
          count={particleState.particleCount} 
          color={particleState.color}
          rotationSpeed={particleState.rotationSpeed}
          particleSize={particleState.particleSize}
          gestureRef={gestureRef}
        />
        <OrbitControls enableZoom={true} enablePan={false} autoRotate={false} />
      </Canvas>
    </div>
  );
};

export default ParticleScene;