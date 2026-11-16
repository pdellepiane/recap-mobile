import { useCallback, useEffect, useRef, useState } from 'react';

const STORY_DURATION_MS = 5500;

type SegmentTiming = {
  segmentStartMs: number;
  segmentOffsetMs: number;
  /** User is holding the story. */
  isHeld: boolean;
  /** Current video is loading / buffering. */
  isWaiting: boolean;
  raf: number;
};

/** Moves the clock only when the effective paused state (held or waiting) flips. */
function applyPauseState(timing: SegmentTiming, isHeld: boolean, isWaiting: boolean): void {
  const wasPaused = timing.isHeld || timing.isWaiting;
  timing.isHeld = isHeld;
  timing.isWaiting = isWaiting;
  const nowPaused = isHeld || isWaiting;
  if (!wasPaused && nowPaused) {
    timing.segmentOffsetMs += Date.now() - timing.segmentStartMs;
  } else if (wasPaused && !nowPaused) {
    timing.segmentStartMs = Date.now();
  }
}

/**
 * Advances the stories carousel with a progress bar; calls `onFinish` after the last slide.
 * Hold to pause via {@link pauseProgress} / {@link resumeProgress}.
 * Tap previous on the first slide restarts that story from the beginning.
 * Left/right taps always start the destination story at 0s.
 * Recap passes per-group duration; event stories pass per-slide duration (videos).
 * {@link setMediaWaiting} freezes the bar while a video loads/buffers.
 */
export function useEventStoriesViewer(
  slideCount: number,
  onFinish: () => void,
  durationMsForIndex?: (index: number) => number,
) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isHeld, setIsHeld] = useState(false);
  const indexRef = useRef(0);
  const slideCountRef = useRef(slideCount);
  slideCountRef.current = slideCount;
  const durationRef = useRef(durationMsForIndex);
  durationRef.current = durationMsForIndex;
  const hasSlides = slideCount > 0;
  const timingRef = useRef<SegmentTiming>({
    segmentStartMs: 0,
    segmentOffsetMs: 0,
    isHeld: false,
    isWaiting: false,
    raf: 0,
  });

  useEffect(() => {
    indexRef.current = currentIndex;
  }, [currentIndex]);

  const pauseProgress = useCallback(() => {
    const timing = timingRef.current;
    if (timing.isHeld) {
      return;
    }
    applyPauseState(timing, true, timing.isWaiting);
    setIsHeld(true);
  }, []);

  const resumeProgress = useCallback(() => {
    const timing = timingRef.current;
    if (!timing.isHeld) {
      return;
    }
    applyPauseState(timing, false, timing.isWaiting);
    setIsHeld(false);
  }, []);

  const setMediaWaiting = useCallback((waiting: boolean) => {
    const timing = timingRef.current;
    if (timing.isWaiting === waiting) {
      return;
    }
    applyPauseState(timing, timing.isHeld, waiting);
  }, []);

  useEffect(() => {
    if (!hasSlides) {
      return undefined;
    }

    let cancelled = false;
    const timing = timingRef.current;
    timing.segmentStartMs = Date.now();
    timing.segmentOffsetMs = 0;
    // A new slide starts un-held; `isWaiting` is owned by the mounted video.
    timing.isHeld = false;
    setIsHeld(false);

    const tick = () => {
      if (cancelled) {
        return;
      }

      if (timing.isHeld || timing.isWaiting) {
        timing.raf = requestAnimationFrame(tick);
        return;
      }

      const elapsedMs = timing.segmentOffsetMs + (Date.now() - timing.segmentStartMs);
      const durationMs = Math.max(1, durationRef.current?.(indexRef.current) ?? STORY_DURATION_MS);
      const p = elapsedMs / durationMs;

      if (p >= 1) {
        const idx = indexRef.current;
        if (idx >= slideCountRef.current - 1) {
          onFinish();
        } else {
          setProgress(0);
          setCurrentIndex(idx + 1);
        }
        return;
      }

      setProgress(p);
      timing.raf = requestAnimationFrame(tick);
    };

    setProgress(0);
    timing.raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(timing.raf);
    };
  }, [currentIndex, hasSlides, onFinish]);

  const resetSegment = useCallback(() => {
    const timing = timingRef.current;
    timing.segmentStartMs = Date.now();
    timing.segmentOffsetMs = 0;
    setProgress(0);
  }, []);

  const restartCurrent = useCallback(() => {
    resetSegment();
  }, [resetSegment]);

  const goPrev = useCallback(() => {
    if (indexRef.current <= 0) {
      restartCurrent();
      return;
    }
    // Reset in this tap so the previous story paints at 0s, not the current elapsed.
    resetSegment();
    indexRef.current -= 1;
    setCurrentIndex(indexRef.current);
  }, [resetSegment, restartCurrent]);

  const goNext = useCallback(() => {
    if (indexRef.current >= slideCountRef.current - 1) {
      onFinish();
      return;
    }
    resetSegment();
    indexRef.current += 1;
    setCurrentIndex(indexRef.current);
  }, [onFinish, resetSegment]);

  return {
    currentIndex,
    progress,
    goPrev,
    goNext,
    pauseProgress,
    resumeProgress,
    /** True while the user holds the story (pause video playback too). */
    isHeld,
    setMediaWaiting,
  };
}
