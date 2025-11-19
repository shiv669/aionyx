/**
 * Time Crank Controller for Aionyx
 * Manages time state and propagates changes to all cycles
 * 
 * Requirements: 3.1, 3.2, 3.3
 */

type TimeChangeCallback = (time: number) => void;

export class TimeCrankController {
  private _currentTime: number;
  private _isPlaying: boolean = false;
  private _playbackSpeed: number = 1;
  private _animationFrameId: number | null = null;
  private _lastFrameTime: number | null = null;
  private _subscribers: Set<TimeChangeCallback> = new Set();
  private _animationTarget: number | null = null;
  private _animationStartTime: number | null = null;
  private _animationDuration: number | null = null;
  private _animationStartValue: number | null = null;

  constructor(initialTime: number = Date.now()) {
    this._currentTime = initialTime;
  }

  /**
   * Get current time position
   */
  get currentTime(): number {
    return this._currentTime;
  }

  /**
   * Set time to a specific timestamp
   * Immediately updates time and notifies all subscribers
   * 
   * @param timestamp - Unix timestamp in milliseconds
   */
  setTime(timestamp: number): void {
    this._currentTime = timestamp;
    this._notifySubscribers();
  }

  /**
   * Animate time movement to a target timestamp
   * Uses easing for smooth transitions
   * 
   * @param timestamp - Target unix timestamp in milliseconds
   * @param duration - Animation duration in milliseconds
   */
  animateToTime(timestamp: number, duration: number): void {
    // Stop any existing playback or animation
    this.pause();

    // Set up animation parameters
    this._animationTarget = timestamp;
    this._animationStartTime = performance.now();
    this._animationDuration = duration;
    this._animationStartValue = this._currentTime;

    // Start animation loop
    this._startAnimationLoop();
  }

  /**
   * Subscribe to time changes
   * Returns unsubscribe function
   * 
   * @param callback - Function to call when time changes
   * @returns Unsubscribe function
   */
  onTimeChange(callback: TimeChangeCallback): () => void {
    this._subscribers.add(callback);
    
    // Return unsubscribe function
    return () => {
      this._subscribers.delete(callback);
    };
  }

  /**
   * Start continuous playback at specified speed
   * 
   * @param speed - Playback speed multiplier (1 = real-time, 2 = 2x speed, etc.)
   */
  play(speed: number = 1): void {
    if (this._isPlaying) {
      // Update speed if already playing
      this._playbackSpeed = speed;
      return;
    }

    this._isPlaying = true;
    this._playbackSpeed = speed;
    this._lastFrameTime = performance.now();
    this._startAnimationLoop();
  }

  /**
   * Pause playback
   */
  pause(): void {
    this._isPlaying = false;
    this._animationTarget = null;
    this._lastFrameTime = null;
    
    if (this._animationFrameId !== null) {
      cancelAnimationFrame(this._animationFrameId);
      this._animationFrameId = null;
    }
  }

  /**
   * Reset time to initial value (current real time)
   */
  reset(): void {
    this.pause();
    this.setTime(Date.now());
  }

  /**
   * Start the animation loop
   * Handles both playback and animated transitions
   */
  private _startAnimationLoop(): void {
    const animate = () => {
      const now = performance.now();

      // Handle animated transition to target
      if (this._animationTarget !== null && 
          this._animationStartTime !== null && 
          this._animationDuration !== null &&
          this._animationStartValue !== null) {
        
        const elapsed = now - this._animationStartTime;
        const progress = Math.min(elapsed / this._animationDuration, 1);
        
        // Ease-in-out function for smooth animation
        const easedProgress = this._easeInOutCubic(progress);
        
        const delta = this._animationTarget - this._animationStartValue;
        this._currentTime = this._animationStartValue + (delta * easedProgress);
        this._notifySubscribers();

        if (progress < 1) {
          this._animationFrameId = requestAnimationFrame(animate);
        } else {
          // Animation complete
          this._animationTarget = null;
          this._animationStartTime = null;
          this._animationDuration = null;
          this._animationStartValue = null;
          this._animationFrameId = null;
        }
        return;
      }

      // Handle continuous playback
      if (this._isPlaying && this._lastFrameTime !== null) {
        const deltaTime = now - this._lastFrameTime;
        // Apply playback speed to time advancement
        this._currentTime += deltaTime * this._playbackSpeed;
        this._notifySubscribers();
        this._lastFrameTime = now;
        this._animationFrameId = requestAnimationFrame(animate);
        return;
      }

      // No active animation or playback
      this._animationFrameId = null;
    };

    this._animationFrameId = requestAnimationFrame(animate);
  }

  /**
   * Easing function for smooth animations
   * Cubic ease-in-out
   */
  private _easeInOutCubic(t: number): number {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /**
   * Notify all subscribers of time change
   */
  private _notifySubscribers(): void {
    this._subscribers.forEach(callback => {
      callback(this._currentTime);
    });
  }

  /**
   * Clean up resources
   */
  destroy(): void {
    this.pause();
    this._subscribers.clear();
  }
}
