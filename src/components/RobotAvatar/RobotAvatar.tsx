import React, { useEffect, useRef } from 'react';
import './RobotAvatar.css';

// Asset imports
import frontFacingImg from './assets/robot-front.png';
import idleRight from './assets/robot-idle-right.png';
import idleLeft from './assets/robot-idle-left.png';
import walk1Right from './assets/robot-walk1-right.png';
import walk1Left from './assets/robot-walk1-left.png';
import walk2Right from './assets/robot-walk2-right.png';
import walk2Left from './assets/robot-walk2-left.png';
import walk3Right from './assets/robot-walk3-right.png';
import walk3Left from './assets/robot-walk3-left.png';
import walk4Right from './assets/robot-walk4-right.png';
import walk4Left from './assets/robot-walk4-left.png';

// Ordered walk cycle frame sequences
const RIGHT_FRAMES = [walk1Right, walk2Right, walk3Right, walk4Right];
const LEFT_FRAMES = [walk1Left, walk2Left, walk3Left, walk4Left];

// Formal animation state definition
export enum AvatarState {
  IDLE_FRONT = 'IDLE_FRONT',
  WALKING_RIGHT = 'WALKING_RIGHT',
  WALKING_LEFT = 'WALKING_LEFT',
}

// Inactivity threshold to transition from walking to standing still
const INACTIVITY_THRESHOLD_MS = 150;
// Scroll distance required to advance 1 walk-cycle frame (smooth 4-frame gait)
const PX_PER_WALK_STEP = 24;

export const RobotAvatar: React.FC = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    currentState: AvatarState.IDLE_FRONT,
    currentX: 24,
    targetX: 24,
    walkFrameIndex: 0,
    accumulatedDistance: 0,
    lastScrollY: 0,
    lastRenderedSrc: '',
    lastShadowKey: '',
    stopTimer: null as number | null,
    rafId: null as number | null,
    prefersReducedMotion: false,
  });

  useEffect(() => {
    // 1. Accessibility: Check prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    stateRef.current.prefersReducedMotion = mediaQuery.matches;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      stateRef.current.prefersReducedMotion = e.matches;
      if (e.matches) {
        setAvatarState(AvatarState.IDLE_FRONT);
      }
    };
    mediaQuery.addEventListener('change', handleMotionChange);

    // 2. Preload all animation frames into browser cache for instant synchronous frame swaps
    const allImages = [
      frontFacingImg,
      idleRight,
      idleLeft,
      walk1Right,
      walk1Left,
      walk2Right,
      walk2Left,
      walk3Right,
      walk3Left,
      walk4Right,
      walk4Left,
    ];
    allImages.forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    const getLayoutMetrics = () => {
      const vw = window.innerWidth;
      const margin = vw < 640 ? 12 : vw < 1024 ? 16 : 24;
      const avatarW = vw < 640 ? 64 : vw < 1024 ? 84 : 100;
      const maxTravel = Math.max(0, vw - avatarW - margin * 2);
      return { margin, maxTravel };
    };

    /**
     * Synchronously applies the correct sprite asset and shadow geometry based on the
     * active state and current walkFrameIndex.
     */
    const applyFrameVisuals = () => {
      const state = stateRef.current;
      if (!imgRef.current) return;

      let targetSrc: string;
      let isLifted = false;

      switch (state.currentState) {
        case AvatarState.IDLE_FRONT:
          targetSrc = frontFacingImg;
          isLifted = false;
          break;
        case AvatarState.WALKING_RIGHT:
          targetSrc = RIGHT_FRAMES[state.walkFrameIndex];
          isLifted = state.walkFrameIndex === 1 || state.walkFrameIndex === 3;
          break;
        case AvatarState.WALKING_LEFT:
          targetSrc = LEFT_FRAMES[state.walkFrameIndex];
          isLifted = state.walkFrameIndex === 1 || state.walkFrameIndex === 3;
          break;
      }

      // Update image source only when it changes
      if (state.lastRenderedSrc !== targetSrc) {
        state.lastRenderedSrc = targetSrc;
        imgRef.current.src = targetSrc;
      }

      // Expose state attributes on DOM for inspection and test verification
      if (wrapperRef.current) {
        wrapperRef.current.dataset.avatarState = state.currentState;
        wrapperRef.current.dataset.walkFrame = String(state.walkFrameIndex);
      }

      // Update shadow scale and opacity
      if (shadowRef.current) {
        const shadowKey = `${state.currentState}_${isLifted}`;
        if (state.lastShadowKey !== shadowKey) {
          state.lastShadowKey = shadowKey;
          shadowRef.current.style.transform = isLifted
            ? 'translateX(-50%) scale(0.85)'
            : 'translateX(-50%) scale(1)';
          shadowRef.current.style.opacity = isLifted ? '0.7' : '1';
        }
      }
    };

    /**
     * Deterministic State Machine Transition Function
     */
    const setAvatarState = (newState: AvatarState) => {
      const state = stateRef.current;
      if (state.currentState === newState) return;

      const prevState = state.currentState;
      state.currentState = newState;

      // When starting a new walk cycle from IDLE_FRONT, always start on Contact Frame 0
      if (prevState === AvatarState.IDLE_FRONT && newState !== AvatarState.IDLE_FRONT) {
        state.walkFrameIndex = 0;
        state.accumulatedDistance = 0;
      }

      // Immediately apply the new sprite so there is ZERO delay, flash, or intermediate frame
      applyFrameVisuals();
    };

    /**
     * RequestAnimationFrame render loop: updates smooth horizontal translation and walk bobbing.
     */
    const renderTick = () => {
      const state = stateRef.current;

      if (!state.prefersReducedMotion && wrapperRef.current) {
        // Interpolate horizontal position toward targetX
        const dx = state.targetX - state.currentX;
        if (Math.abs(dx) > 0.1) {
          state.currentX += dx * 0.28;
        } else {
          state.currentX = state.targetX;
        }

        // Bobbing bounce only during active walking passing frames
        const isWalking = state.currentState !== AvatarState.IDLE_FRONT;
        const isLifted = isWalking && (state.walkFrameIndex === 1 || state.walkFrameIndex === 3);
        const bounceY = isLifted ? -3.5 : 0;

        wrapperRef.current.style.transform = `translate3d(${state.currentX.toFixed(1)}px, ${bounceY}px, 0)`;
      }

      applyFrameVisuals();

      // Continue animation loop if still moving or in an active walking state
      const isMoving = Math.abs(state.targetX - state.currentX) > 0.1;
      const isWalking = state.currentState !== AvatarState.IDLE_FRONT;

      if (isMoving || isWalking) {
        state.rafId = requestAnimationFrame(renderTick);
      } else {
        state.rafId = null;
      }
    };

    const scheduleTick = () => {
      if (stateRef.current.rafId === null) {
        stateRef.current.rafId = requestAnimationFrame(renderTick);
      }
    };

    /**
     * Inactivity callback: triggered when user stops scrolling.
     */
    const onScrollStop = () => {
      const state = stateRef.current;
      state.stopTimer = null;

      // Snap currentX to targetX so there is no residual sliding in front pose
      state.currentX = state.targetX;
      setAvatarState(AvatarState.IDLE_FRONT);
      scheduleTick();
    };

    /**
     * Main scroll event listener: immediately calculates direction delta and updates state.
     */
    const handleScroll = () => {
      const state = stateRef.current;
      const doc = document.documentElement;
      const scrollableHeight = doc.scrollHeight - window.innerHeight;
      const currentScrollY = window.scrollY || window.pageYOffset || 0;
      const progress = scrollableHeight > 0 ? Math.max(0, Math.min(1, currentScrollY / scrollableHeight)) : 0;

      const deltaY = currentScrollY - state.lastScrollY;
      state.lastScrollY = currentScrollY;

      // Ignore micro-jitter / zero delta
      if (Math.abs(deltaY) < 0.2) {
        return;
      }

      // If motion is reduced, keep in IDLE_FRONT
      if (state.prefersReducedMotion) {
        return;
      }

      // 1. Determine direction and transition state immediately
      if (deltaY > 0) {
        // Scrolling down: transition to WALKING_RIGHT
        if (state.currentState !== AvatarState.WALKING_RIGHT) {
          setAvatarState(AvatarState.WALKING_RIGHT);
        }
      } else {
        // Scrolling up: transition to WALKING_LEFT
        if (state.currentState !== AvatarState.WALKING_LEFT) {
          setAvatarState(AvatarState.WALKING_LEFT);
        }
      }

      // 2. Advance walk cycle frame based on actual scroll distance
      const absDelta = Math.abs(deltaY);
      state.accumulatedDistance += absDelta;
      if (state.accumulatedDistance >= PX_PER_WALK_STEP) {
        const steps = Math.floor(state.accumulatedDistance / PX_PER_WALK_STEP);
        state.walkFrameIndex = (state.walkFrameIndex + steps) % 4;
        state.accumulatedDistance %= PX_PER_WALK_STEP;
      }

      // 3. Update target horizontal position
      const { margin, maxTravel } = getLayoutMetrics();
      state.targetX = margin + progress * maxTravel;

      // 4. Reset inactivity timer
      if (state.stopTimer !== null) {
        clearTimeout(state.stopTimer);
      }
      state.stopTimer = window.setTimeout(onScrollStop, INACTIVITY_THRESHOLD_MS);

      // 5. Schedule render tick
      scheduleTick();
    };

    const handleResize = () => {
      const state = stateRef.current;
      const doc = document.documentElement;
      const scrollableHeight = doc.scrollHeight - window.innerHeight;
      const currentScrollY = window.scrollY || window.pageYOffset || 0;
      const progress = scrollableHeight > 0 ? Math.max(0, Math.min(1, currentScrollY / scrollableHeight)) : 0;

      const { margin, maxTravel } = getLayoutMetrics();
      state.targetX = margin + progress * maxTravel;
      state.currentX = state.targetX;

      if (wrapperRef.current) {
        wrapperRef.current.style.transform = `translate3d(${state.currentX.toFixed(1)}px, 0px, 0)`;
      }
      applyFrameVisuals();
      scheduleTick();
    };

    // Initialize initial position on mount
    const doc = document.documentElement;
    const initialScrollable = doc.scrollHeight - window.innerHeight;
    const initialScrollY = window.scrollY || window.pageYOffset || 0;
    const initialProgress = initialScrollable > 0 ? Math.max(0, Math.min(1, initialScrollY / initialScrollable)) : 0;
    const { margin, maxTravel } = getLayoutMetrics();
    stateRef.current.currentX = margin + initialProgress * maxTravel;
    stateRef.current.targetX = stateRef.current.currentX;
    stateRef.current.lastScrollY = initialScrollY;
    stateRef.current.currentState = AvatarState.IDLE_FRONT;

    if (wrapperRef.current) {
      wrapperRef.current.style.transform = `translate3d(${stateRef.current.currentX.toFixed(1)}px, 0px, 0)`;
    }
    applyFrameVisuals();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      mediaQuery.removeEventListener('change', handleMotionChange);
      if (stateRef.current.stopTimer !== null) {
        clearTimeout(stateRef.current.stopTimer);
      }
      if (stateRef.current.rafId !== null) {
        cancelAnimationFrame(stateRef.current.rafId);
      }
    };
  }, []);

  return (
    <aside
      ref={wrapperRef}
      className="robot-avatar-wrapper"
      aria-label="Interactive robotic companion"
      role="complementary"
      data-avatar-state="IDLE_FRONT"
      data-walk-frame="0"
    >
      <div className="robot-avatar-container">
        <div ref={shadowRef} className="robot-avatar-shadow" aria-hidden="true" />
        <img
          ref={imgRef}
          src={frontFacingImg}
          alt="AI Robot Companion"
          className="robot-avatar-sprite"
          draggable={false}
          loading="eager"
          decoding="async"
        />
      </div>
    </aside>
  );
};

export default RobotAvatar;
