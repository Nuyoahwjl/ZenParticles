/**
 * Improved gesture recognition with adaptive normalization and filtering.
 */

export interface GestureConfig {
  /** Use only 2D (x,y) distance instead of 3D (x,y,z). Default true. */
  use2DDistance?: boolean;
  /** Smoothing factor for exponential moving average on landmarks (0-1). Lower = smoother. Default 0.2. */
  smoothingAlpha?: number;
  /** Number of recent distances to track for adaptive range. Default 60 (~1 second at 60fps). */
  adaptiveWindowSize?: number;
  /** Fixed calibration values (optional). If provided, adaptive range is disabled. */
  calibration?: {
    minDistance: number;
    maxDistance: number;
  };
}

export interface ProcessedGesture {
  /** Normalized pinch distance (0 = closed, 1 = open). */
  normalizedPinch: number;
  /** Raw distance (Euclidean) before normalization. */
  rawDistance: number;
  /** Whether hand is currently detected. */
  detected: boolean;
  /** Gesture state based on hysteresis thresholds. */
  gestureState: 'CLOSED' | 'OPENING' | 'OPEN' | 'CLOSING';
  /** Whether calibration mode is active. */
  isCalibrating?: boolean;
  /** Calibration progress if in calibration mode. */
  calibrationProgress?: {
    minCaptured: boolean;
    maxCaptured: boolean;
    minSamples: number;
    maxSamples: number;
  };
}

type NormalizedLandmark = {
  x: number;
  y: number;
  z: number;
};

/**
 * Gesture processor that improves accuracy through:
 * 1. Exponential moving average filtering of landmark positions
 * 2. Adaptive normalization based on observed min/max distances
 * 3. Optional 2D distance (ignoring less reliable z-axis)
 */
export class GestureProcessor {
  private config: Required<Omit<GestureConfig, 'calibration'>> & {
    calibration?: GestureConfig['calibration'];
  };
  private filteredThumb: NormalizedLandmark;
  private filteredIndex: NormalizedLandmark;
  private recentDistances: number[];
  private adaptiveMin: number;
  private adaptiveMax: number;
  private gestureState: ProcessedGesture['gestureState'] = 'OPEN';
  private lastRawDistance = 0;
  private calibrationState?: {
    minSamples: number[];
    maxSamples: number[];
  };

  constructor(config: GestureConfig = {}) {
    this.config = {
      use2DDistance: config.use2DDistance ?? true,
      smoothingAlpha: config.smoothingAlpha ?? 0.2,
      adaptiveWindowSize: config.adaptiveWindowSize ?? 60,
      calibration: config.calibration,
    };

    // Initialize filtered landmarks at origin
    this.filteredThumb = { x: 0, y: 0, z: 0 };
    this.filteredIndex = { x: 0, y: 0, z: 0 };

    // Adaptive range tracking
    this.recentDistances = [];
    this.adaptiveMin = 0.02;  // Fallback defaults
    this.adaptiveMax = 0.17;  // 0.02 + 0.15

    // If calibration provided, use fixed range
    if (config.calibration) {
      this.adaptiveMin = config.calibration.minDistance;
      this.adaptiveMax = config.calibration.maxDistance;
    }
  }

  /**
   * Update with new landmark data from MediaPipe.
   * @param landmarks Array of 21 normalized landmarks (0-1).
   * @returns Processed gesture information.
   */
  update(landmarks: NormalizedLandmark[]): ProcessedGesture {
    // Check if hand is detected
    if (!landmarks || landmarks.length < 9) {
      return {
        normalizedPinch: 0,
        rawDistance: 0,
        detected: false,
        gestureState: 'OPEN', // default when no hand
      };
    }

    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];

    // Apply exponential moving average filtering
    this.filteredThumb = this.applyEMA(this.filteredThumb, thumbTip);
    this.filteredIndex = this.applyEMA(this.filteredIndex, indexTip);

    // Calculate distance (2D or 3D)
    const rawDistance = this.calculateDistance(this.filteredThumb, this.filteredIndex);
    this.lastRawDistance = rawDistance;

    // Update adaptive range (unless using calibration)
    if (!this.config.calibration) {
      this.updateAdaptiveRange(rawDistance);
    }

    // Normalize using current range (adaptive or calibrated)
    const normalizedPinch = this.normalizeDistance(rawDistance);

    // Update gesture state with hysteresis
    const newGestureState = this.updateGestureState(normalizedPinch);

    return {
      normalizedPinch,
      rawDistance,
      detected: true,
      gestureState: newGestureState,
      isCalibrating: !!this.calibrationState,
      calibrationProgress: this.calibrationState ? {
        minCaptured: this.calibrationState.minSamples.length > 0,
        maxCaptured: this.calibrationState.maxSamples.length > 0,
        minSamples: this.calibrationState.minSamples.length,
        maxSamples: this.calibrationState.maxSamples.length,
      } : undefined,
    };
  }

  /**
   * Start calibration mode. Resets any previous calibration.
   */
  startCalibration(): void {
    this.calibrationState = {
      minSamples: [],
      maxSamples: [],
    };
  }

  /**
   * Capture current distance as min or max calibration point.
   * Requires calibration mode to be active.
   * @returns true if captured, false otherwise
   */
  captureCalibrationPoint(label: 'min' | 'max'): boolean {
    if (!this.calibrationState) return false;
    if (this.lastRawDistance <= 0) return false; // No valid distance yet

    if (label === 'min') {
      this.calibrationState.minSamples.push(this.lastRawDistance);
    } else {
      this.calibrationState.maxSamples.push(this.lastRawDistance);
    }
    return true;
  }

  /**
   * Finish calibration and store the captured min/max distances.
   * Computes average of captured samples and sets calibration.
   * @returns success flag
   */
  finishCalibration(): boolean {
    if (!this.calibrationState) return false;
    if (this.calibrationState.minSamples.length === 0 || this.calibrationState.maxSamples.length === 0) {
      return false; // Need at least one sample each
    }

    // Compute average distances
    const avgMin = this.calibrationState.minSamples.reduce((a, b) => a + b, 0) / this.calibrationState.minSamples.length;
    const avgMax = this.calibrationState.maxSamples.reduce((a, b) => a + b, 0) / this.calibrationState.maxSamples.length;

    // Ensure min < max, swap if needed
    const minDistance = Math.min(avgMin, avgMax);
    const maxDistance = Math.max(avgMin, avgMax);

    // Set calibration (overrides adaptive range)
    this.config.calibration = { minDistance, maxDistance };
    this.calibrationState = undefined;
    return true;
  }

  /**
   * Set calibration values directly (e.g., from localStorage).
   */
  setCalibration(minDistance: number, maxDistance: number): void {
    if (minDistance >= maxDistance) {
      console.warn('Calibration min must be less than max');
      return;
    }
    this.config.calibration = { minDistance, maxDistance };
  }

  /**
   * Clear calibration, reverting to adaptive range.
   */
  clearCalibration(): void {
    this.config.calibration = undefined;
  }

  /**
   * Check if calibration is active.
   */
  isCalibrated(): boolean {
    return !!this.config.calibration;
  }

  /**
   * Reset adaptive range tracking (clears history).
   */
  resetAdaptiveRange(): void {
    this.recentDistances = [];
    this.adaptiveMin = 0.02;
    this.adaptiveMax = 0.17;
  }

  /**
   * Get current adaptive min/max distances.
   * Returns calibration range if calibration is active, otherwise adaptive range.
   */
  getAdaptiveRange(): { min: number; max: number } {
    if (this.config.calibration) {
      return { min: this.config.calibration.minDistance, max: this.config.calibration.maxDistance };
    }
    return { min: this.adaptiveMin, max: this.adaptiveMax };
  }

  // Private methods

  private applyEMA(
    filtered: NormalizedLandmark,
    current: NormalizedLandmark
  ): NormalizedLandmark {
    const alpha = this.config.smoothingAlpha;
    return {
      x: alpha * current.x + (1 - alpha) * filtered.x,
      y: alpha * current.y + (1 - alpha) * filtered.y,
      z: alpha * current.z + (1 - alpha) * filtered.z,
    };
  }

  private calculateDistance(a: NormalizedLandmark, b: NormalizedLandmark): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    if (this.config.use2DDistance) {
      return Math.sqrt(dx * dx + dy * dy);
    } else {
      const dz = a.z - b.z;
      return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }
  }

  private updateAdaptiveRange(distance: number): void {
    // Add to sliding window
    this.recentDistances.push(distance);
    if (this.recentDistances.length > this.config.adaptiveWindowSize) {
      this.recentDistances.shift();
    }

    // Need enough samples to compute percentiles
    if (this.recentDistances.length < 10) return;

    // Compute percentiles (simple sorting)
    const sorted = [...this.recentDistances].sort((a, b) => a - b);
    const minIndex = Math.floor(sorted.length * 0.05); // 5th percentile
    const maxIndex = Math.floor(sorted.length * 0.95); // 95th percentile

    // Smoothly adapt min/max using EMA
    const newMin = sorted[minIndex];
    const newMax = sorted[maxIndex];

    // Ensure valid range (max > min, and reasonable spread)
    if (newMax - newMin > 0.01) {
      // EMA with slower adaptation for stability
      const adaptAlpha = 0.05;
      this.adaptiveMin = adaptAlpha * newMin + (1 - adaptAlpha) * this.adaptiveMin;
      this.adaptiveMax = adaptAlpha * newMax + (1 - adaptAlpha) * this.adaptiveMax;

      // Prevent min from going too low (below realistic touching distance)
      if (this.adaptiveMin < 0.005) this.adaptiveMin = 0.005;
      // Prevent max from being too close to min
      if (this.adaptiveMax - this.adaptiveMin < 0.02) {
        this.adaptiveMax = this.adaptiveMin + 0.02;
      }
    }
  }

  private normalizeDistance(distance: number): number {
    // Use either calibration fixed range or adaptive range
    const rangeMin = this.config.calibration?.minDistance ?? this.adaptiveMin;
    const rangeMax = this.config.calibration?.maxDistance ?? this.adaptiveMax;
    const range = rangeMax - rangeMin;

    if (range <= 0) return 0; // fallback

    const normalized = (distance - rangeMin) / range;
    // Clamp to [0, 1] with a bit of margin for slight overshoot
    return Math.max(0, Math.min(1, normalized));
  }

  private updateGestureState(normalizedPinch: number): ProcessedGesture['gestureState'] {
    // Hysteresis thresholds to prevent rapid toggling
    const CLOSE_THRESHOLD = 0.2;
    const OPEN_THRESHOLD = 0.8;

    switch (this.gestureState) {
      case 'CLOSED':
        if (normalizedPinch > OPEN_THRESHOLD) {
          this.gestureState = 'OPENING';
        } else if (normalizedPinch > CLOSE_THRESHOLD) {
          this.gestureState = 'OPENING';
        }
        break;
      case 'OPENING':
        if (normalizedPinch >= OPEN_THRESHOLD) {
          this.gestureState = 'OPEN';
        } else if (normalizedPinch <= CLOSE_THRESHOLD) {
          this.gestureState = 'CLOSING';
        }
        break;
      case 'OPEN':
        if (normalizedPinch < CLOSE_THRESHOLD) {
          this.gestureState = 'CLOSING';
        } else if (normalizedPinch < OPEN_THRESHOLD) {
          this.gestureState = 'CLOSING';
        }
        break;
      case 'CLOSING':
        if (normalizedPinch <= CLOSE_THRESHOLD) {
          this.gestureState = 'CLOSED';
        } else if (normalizedPinch >= OPEN_THRESHOLD) {
          this.gestureState = 'OPENING';
        }
        break;
    }

    return this.gestureState;
  }
}

/**
 * Utility function to create a default gesture processor.
 */
export function createGestureProcessor(config?: GestureConfig): GestureProcessor {
  return new GestureProcessor(config);
}