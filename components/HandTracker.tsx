import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import '../types'; // Import types to ensure global JSX augmentation is applied

interface HandTrackerProps {
  onGestureUpdate: (pinchDistance: number, isDetected: boolean) => void;
  visible: boolean;
}

const HandTracker: React.FC<HandTrackerProps> = ({ onGestureUpdate, visible }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const lastVideoTimeRef = useRef(-1);
  const requestRef = useRef<number | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);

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

  const predictWebcam = () => {
    if (!landmarkerRef.current || !videoRef.current) return;

    let startTimeMs = performance.now();
    
    if (lastVideoTimeRef.current !== videoRef.current.currentTime) {
      lastVideoTimeRef.current = videoRef.current.currentTime;
      
      const results = landmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);

      if (results.landmarks && results.landmarks.length > 0) {
        const landmarks = results.landmarks[0];
        // Thumb tip is index 4, Index finger tip is index 8
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];

        // Calculate Euclidean distance (simple 2D approximation is enough for pinch)
        // Landmarks are normalized 0-1.
        const distance = Math.sqrt(
          Math.pow(thumbTip.x - indexTip.x, 2) +
          Math.pow(thumbTip.y - indexTip.y, 2) + 
          Math.pow(thumbTip.z - indexTip.z, 2)
        );

        // Normalize distance for interaction
        // 0.02 is touching, 0.2+ is open
        const normalizedPinch = Math.min(Math.max((distance - 0.02) / 0.15, 0), 1);
        
        onGestureUpdate(normalizedPinch, true);
      } else {
        onGestureUpdate(0, false);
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