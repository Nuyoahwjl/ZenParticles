import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { GestureProcessor } from '../utils/gesture';
import '../types'; // Import types to ensure global JSX augmentation is applied

const DEBUG_GESTURE = false;
const RESET_THRESHOLD_FRAMES = 120; // Reset adaptive range after 2 seconds without hand

interface HandTrackerProps {
  onGestureUpdate: (pinchDistance: number, isDetected: boolean) => void;
  visible: boolean;
}

const HandTracker: React.FC<HandTrackerProps> = ({ onGestureUpdate, visible }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [calibrationProgress, setCalibrationProgress] = useState({ min: false, max: false });
  const [gestureInfo, setGestureInfo] = useState({ pinch: 0, state: 'OPEN' });
  const lastVideoTimeRef = useRef(-1);
  const requestRef = useRef<number | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const gestureProcessorRef = useRef<GestureProcessor | null>(null);
  const debugFrameCountRef = useRef(0);
  const framesWithoutHandRef = useRef(0);
  const calibrationFrameCountRef = useRef(0);
  const gestureUpdateCountRef = useRef(0);

  useEffect(() => {
    const initHandLandmarker = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        
        landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });

        // Start webcam
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: 320,
              height: 240,
              facingMode: "user"
            }
          });
          
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.addEventListener("loadeddata", predictWebcam);
          }
          setLoading(false);
        } else {
            setError("Camera not supported or permission denied.");
            setLoading(false);
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load hand tracking models.");
        setLoading(false);
      }
    };

    initHandLandmarker();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      if (landmarkerRef.current) landmarkerRef.current.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Get or create gesture processor
  const getGestureProcessor = () => {
    if (!gestureProcessorRef.current) {
      gestureProcessorRef.current = new GestureProcessor({
        use2DDistance: true,
        smoothingAlpha: 0.2,
        adaptiveWindowSize: 60,
      });
    }
    return gestureProcessorRef.current;
  };

  // Load saved calibration
  useEffect(() => {
    const saved = localStorage.getItem('gestureCalibration');
    if (saved) {
      try {
        const { min, max } = JSON.parse(saved);
        const processor = getGestureProcessor();
        processor.setCalibration(min, max);
      } catch (e) {
        console.error('Failed to load calibration', e);
      }
    }
  }, []);

  const handleStartCalibration = () => {
    const processor = getGestureProcessor();
    processor.startCalibration();
    setIsCalibrating(true);
    setCalibrationProgress({ min: false, max: false });
  };

  const handleCaptureMin = () => {
    const processor = getGestureProcessor();
    if (processor.captureCalibrationPoint('min')) {
      setCalibrationProgress(prev => ({ ...prev, min: true }));
    }
  };

  const handleCaptureMax = () => {
    const processor = getGestureProcessor();
    if (processor.captureCalibrationPoint('max')) {
      setCalibrationProgress(prev => ({ ...prev, max: true }));
    }
  };

  const handleFinishCalibration = () => {
    const processor = getGestureProcessor();
    if (processor.finishCalibration()) {
      setIsCalibrating(false);
      // Save to localStorage
      const range = processor.getAdaptiveRange();
      localStorage.setItem('gestureCalibration', JSON.stringify(range));
    }
  };

  const handleClearCalibration = () => {
    const processor = getGestureProcessor();
    processor.clearCalibration();
    setIsCalibrating(false);
    localStorage.removeItem('gestureCalibration');
  };

  const predictWebcam = () => {
    if (!landmarkerRef.current || !videoRef.current) return;

    let startTimeMs = performance.now();

    if (lastVideoTimeRef.current !== videoRef.current.currentTime) {
      lastVideoTimeRef.current = videoRef.current.currentTime;

      const results = landmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);

      if (results.landmarks && results.landmarks.length > 0) {
        const landmarks = results.landmarks[0];
        const processor = getGestureProcessor();
        const processed = processor.update(landmarks);

        onGestureUpdate(processed.normalizedPinch, processed.detected);

        // Reset frames without hand counter
        framesWithoutHandRef.current = 0;

        // Debug logging
        if (DEBUG_GESTURE) {
          debugFrameCountRef.current++;
          if (debugFrameCountRef.current % 60 === 0) {
            const range = processor.getAdaptiveRange();
            console.log(`[Gesture] pinch=${processed.normalizedPinch.toFixed(3)}, raw=${processed.rawDistance.toFixed(3)}, state=${processed.gestureState}, range=[${range.min.toFixed(3)}, ${range.max.toFixed(3)}]`);
          }
        }

        // Update gesture info for UI (throttled)
        gestureUpdateCountRef.current++;
        if (gestureUpdateCountRef.current % 10 === 0) {
          setGestureInfo({ pinch: processed.normalizedPinch, state: processed.gestureState });
        }
      } else {
        // No hand detected
        onGestureUpdate(0, false);
        framesWithoutHandRef.current++;
        // Reset adaptive range when hand is lost for extended period
        if (framesWithoutHandRef.current >= RESET_THRESHOLD_FRAMES) {
          const processor = getGestureProcessor();
          processor.resetAdaptiveRange();
          framesWithoutHandRef.current = 0;
          if (DEBUG_GESTURE) console.log('[Gesture] Reset adaptive range due to hand loss');
        }
        // Update gesture info for UI (throttled)
        gestureUpdateCountRef.current++;
        if (gestureUpdateCountRef.current % 10 === 0) {
          setGestureInfo({ pinch: 0, state: 'OPEN' });
        }
      }
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  return (
    <div className={`fixed bottom-4 right-4 z-50 overflow-hidden rounded-xl border border-white/20 shadow-2xl bg-black/50 backdrop-blur-sm transition-all duration-500 ease-in-out ${
      visible 
        ? 'opacity-100 translate-y-0 scale-100' 
        : 'opacity-0 translate-y-4 scale-95 pointer-events-none'
    }`}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`w-32 h-24 object-cover transform -scale-x-100 ${loading ? 'opacity-0' : 'opacity-100'}`}
      />
      {DEBUG_GESTURE && (
        <div className="absolute top-0 left-0 right-0">
          {/* Gesture status bar */}
          <div className="bg-black/50 text-[10px] text-white p-1">
            Pinch: {gestureInfo.pinch.toFixed(2)} State: {gestureInfo.state}
          </div>
          {/* Calibration UI */}
          <div className="bg-black/70 p-2 text-xs text-white">
            {!isCalibrating ? (
              <div className="flex flex-col gap-1">
                <button onClick={handleStartCalibration} className="bg-blue-500 px-2 py-1 rounded">Calibrate</button>
                <button onClick={handleClearCalibration} className="bg-gray-500 px-2 py-1 rounded">Clear Calibration</button>
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <div className="text-xs">Calibration mode</div>
                <button onClick={handleCaptureMin} disabled={calibrationProgress.min} className="bg-green-500 px-2 py-1 rounded disabled:opacity-50">
                  {calibrationProgress.min ? 'Min Captured' : 'Capture Closed Hand'}
                </button>
                <button onClick={handleCaptureMax} disabled={calibrationProgress.max} className="bg-green-500 px-2 py-1 rounded disabled:opacity-50">
                  {calibrationProgress.max ? 'Max Captured' : 'Capture Open Hand'}
                </button>
                <button onClick={handleFinishCalibration} disabled={!calibrationProgress.min || !calibrationProgress.max} className="bg-blue-500 px-2 py-1 rounded disabled:opacity-50">
                  Finish
                </button>
                <button onClick={() => setIsCalibrating(false)} className="bg-gray-500 px-2 py-1 rounded">Cancel</button>
              </div>
            )}
          </div>
        </div>
      )}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-white/70">
          Loading AI...
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-red-400 bg-black/80 p-2 text-center">
          {error}
        </div>
      )}
      <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-[10px] text-white/80 text-center py-1">
        Show Hand
      </div>
    </div>
  );
};

export default HandTracker;