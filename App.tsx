import React, { useState, useRef, useCallback } from 'react';
import ParticleScene from './components/ParticleScene';
import Controls from './components/Controls';
import HandTracker from './components/HandTracker';
import { ParticleState, ShapeType, HandGestures } from './types';

function App() {
  const [particleState, setParticleState] = useState<ParticleState>({
    shape: ShapeType.HEART,
    color: '#ff0055',
    particleCount: 4000,
    rotationSpeed: 0.1,
    particleSize: 0.03,
    showCameraFeed: false
  });

  const [isFullscreen, setIsFullscreen] = useState(false);

  // Use a ref for gesture data to avoid re-rendering the whole React tree 60 times a second
  // The ParticleScene components will read from this ref in their animation loop
  const gestureRef = useRef<HandGestures>({ pinch: 1, detected: false });

  const handleGestureUpdate = useCallback((pinch: number, detected: boolean) => {
    // MediaPipe gives us raw data, we can smooth it here if needed, 
    // but we'll let the animation loop handle lerping for visual smoothness.
    gestureRef.current = { pinch, detected };
  }, []);

  const handleStateChange = (updates: Partial<ParticleState>) => {
    setParticleState(prev => ({ ...prev, ...updates }));
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans select-none">
      
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0">
        <ParticleScene 
          particleState={particleState} 
          gestureRef={gestureRef} 
        />
      </div>

      {/* Computer Vision Layer (Hidden video + Logic) */}
      <HandTracker 
        onGestureUpdate={handleGestureUpdate} 
        visible={particleState.showCameraFeed} 
      />

      {/* UI Overlay Layer */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <Controls 
          state={particleState} 
          onChange={handleStateChange}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
        />
      </div>
    </div>
  );
}

export default App;