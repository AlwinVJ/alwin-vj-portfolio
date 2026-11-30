import React, { useEffect, useRef, memo } from 'react';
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

// Inactivity threshold to transition from walking to standing still (200ms accommodates natural mouse wheel tick cadence)
const INACTIVITY_THRESHOLD_MS = 200;
// Scroll distance required to advance 1 walk-cycle frame (smooth 4-frame gait)
const PX_PER_WALK_STEP = 24;

export const RobotAvatarComponent: React.FC = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const blinkOverlayRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    currentState: AvatarState.IDLE_FRONT,
    currentX: 24,
    targetX: 24,
    walkFrameIndex: 0,
    accumulatedDistance: 0,
    lastScrollY: 0,
    lastActivityTime: Date.now(),
    lastTickTime: performance.now(),
    activityToken: 0, // Monotonically increasing session ID to prevent stale timer callbacks
    stopTimer: null as number | null,
    rafId: null as number | null,
    blinkTimer: null as number | null,
    blinkActive: false,
    prefersReducedMotion: false,
    lastShadowKey: '',
  });

  useEffect(() => {
    const state = stateRef.current;

    // 1. Accessibility: Check prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    state.prefersReducedMotion = mediaQuery.matches;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      state.prefersReducedMotion = e.matches;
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
     * active state and current walkFrameIndex directly to the DOM elements.
     */
    const applyFrameVisuals = () => {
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

      // Verify and update actual DOM image src (using endsWith check to handle absolute URL resolution by browser)
      const currentDomSrc = imgRef.current.src;
      if (!currentDomSrc.endsWith(targetSrc) && currentDomSrc !== targetSrc) {
        imgRef.current.src = targetSrc;
      }

      // Synchronize DOM data attributes for automated verification and inspection
      if (wrapperRef.current) {
        if (wrapperRef.current.dataset.avatarState !== state.currentState) {
          wrapperRef.current.dataset.avatarState = state.currentState;
        }
        const frameStr = String(state.walkFrameIndex);
        if (wrapperRef.current.dataset.walkFrame !== frameStr) {
          wrapperRef.current.dataset.walkFrame = frameStr;
        }
      }

      // Update shadow geometry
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
    const cancelBlink = () => {
      if (state.blinkTimer !== null) {
        clearTimeout(state.blinkTimer);
        state.blinkTimer = null;
      }
      state.blinkActive = false;
      if (blinkOverlayRef.current) {
        blinkOverlayRef.current.classList.remove('is-blinking');
      }
    };

    const triggerBlink = () => {
      // Blinking strictly operates when standing idle front, tab is visible, and motion is not reduced
      if (
        state.currentState !== AvatarState.IDLE_FRONT ||
        document.hidden ||
        state.prefersReducedMotion
      ) {
        cancelBlink();
        return;
      }

      state.blinkActive = true;
      if (blinkOverlayRef.current) {
        blinkOverlayRef.current.classList.add('is-blinking');
      }

      // Blink animation lasts 240ms in CSS
      window.setTimeout(() => {
        if (!state.blinkActive) return;
        state.blinkActive = false;
        if (blinkOverlayRef.current) {
          blinkOverlayRef.current.classList.remove('is-blinking');
        }

        // 12% probability of a natural quick double-blink for character expressiveness
        const isDoubleBlink = Math.random() < 0.12;
        if (isDoubleBlink && state.currentState === AvatarState.IDLE_FRONT && !document.hidden) {
          state.blinkTimer = window.setTimeout(() => {
            triggerBlink();
          }, 150);
        } else {
          scheduleNextBlink();
        }
      }, 240);
    };

    const scheduleNextBlink = (minMs = 3200, maxMs = 6500) => {
      cancelBlink();
      if (
        state.currentState !== AvatarState.IDLE_FRONT ||
        document.hidden ||
        state.prefersReducedMotion
      ) {
        return;
      }
      const delay = minMs + Math.random() * (maxMs - minMs);
      state.blinkTimer = window.setTimeout(triggerBlink, delay);
    };

    const setAvatarState = (newState: AvatarState) => {
      if (state.currentState === newState) return;

      const prevState = state.currentState;
      state.currentState = newState;

      // Handle eye blinking transition: strictly cancel when moving, resume when idle front
      if (newState !== AvatarState.IDLE_FRONT) {
        cancelBlink();
      } else {
        scheduleNextBlink(2200, 4500);
      }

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
      const now = performance.now();
      state.lastTickTime = now;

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
      const now = performance.now();
      // Resiliency check: If an existing RAF handle is present but no frame has executed
      // for over 250ms, the browser throttled or dropped the previous compositor frame.
      // Cancel the orphaned RAF and launch a fresh frame immediately.
      if (state.rafId !== null && now - state.lastTickTime > 250) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }

      if (state.rafId === null) {
        state.lastTickTime = now;
        state.rafId = requestAnimationFrame(renderTick);
      }
    };

    /**
     * Inactivity callback: triggered when user stops scrolling.
     * Uses session token validation to guarantee that outdated timers NEVER overwrite active scrolling.
     */
    const onScrollStop = (expectedToken: number) => {
      // Invalidation check: if a newer scroll interaction occurred, ignore this stale timeout
      if (expectedToken !== state.activityToken) {
        return;
      }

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
      const doc = document.documentElement;
      const scrollableHeight = doc.scrollHeight - window.innerHeight;
      const currentScrollY = window.scrollY || window.pageYOffset || 0;
      const progress = scrollableHeight > 0 ? Math.max(0, Math.min(1, currentScrollY / scrollableHeight)) : 0;

      const now = Date.now();
      const timeSinceLastActivity = now - state.lastActivityTime;
      state.lastActivityTime = now;

      // Inactivity Resumption Recovery:
      // If resuming after a prolonged idle period (> 800ms) or browser throttling:
      const isResumingFromIdle = timeSinceLastActivity > 800;
      if (isResumingFromIdle) {
        // Cancel any stale/delayed background timers
        if (state.stopTimer !== null) {
          clearTimeout(state.stopTimer);
          state.stopTimer = null;
        }
        cancelBlink();

        // Invalidate previous session token to block race conditions
        state.activityToken++;

        // Reset walk cycle frame gait accumulators to start fresh on Contact Frame 0
        state.walkFrameIndex = 0;
        state.accumulatedDistance = 0;
        state.lastTickTime = performance.now();

        // Cancel any stalled RAF handle
        if (state.rafId !== null) {
          cancelAnimationFrame(state.rafId);
          state.rafId = null;
        }
      }

      const deltaY = currentScrollY - state.lastScrollY;
      state.lastScrollY = currentScrollY;

      // Ignore micro-jitter / zero delta (e.g. sub-pixel rounding or resting finger)
      if (Math.abs(deltaY) < 0.2) {
        return;
      }

      // Increment monotonic activity session token for this active interaction
      const currentToken = ++state.activityToken;
      cancelBlink();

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

      // Force synchronous frame visual application during active interaction
      applyFrameVisuals();

      // 4. Reset inactivity timer with token binding
      if (state.stopTimer !== null) {
        clearTimeout(state.stopTimer);
      }
      state.stopTimer = window.setTimeout(() => {
        onScrollStop(currentToken);
      }, INACTIVITY_THRESHOLD_MS);

      // 5. Schedule render tick
      scheduleTick();
    };

    /**
     * Window resize handler
     */
    const handleResize = () => {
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

    /**
     * Browser Lifecycle and Page Visibility Recovery Handler:
     * Restores state cleanly across tab suspension, window focus/blur, bfcache restoration,
     * and idle throttling.
     */
    const recoverLifecycleState = (isActive: boolean) => {
      // 1. Monotonically advance activity token to invalidate any delayed or queued background timers
      state.activityToken++;

      // 2. Clear any active inactivity or blinking timers
      if (state.stopTimer !== null) {
        clearTimeout(state.stopTimer);
        state.stopTimer = null;
      }
      cancelBlink();

      // 3. Reset stalled or abandoned RAF handles from previous session
      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }

      // 4. Synchronize scroll coordinate anchors to prevent phantom delta spikes
      const currentScrollY = window.scrollY || window.pageYOffset || 0;
      state.lastScrollY = currentScrollY;
      state.lastActivityTime = Date.now();
      state.lastTickTime = performance.now();

      // 5. Recompute layout bounds and target coordinate
      const doc = document.documentElement;
      const scrollableHeight = doc.scrollHeight - window.innerHeight;
      const progress = scrollableHeight > 0 ? Math.max(0, Math.min(1, currentScrollY / scrollableHeight)) : 0;
      const { margin, maxTravel } = getLayoutMetrics();
      state.targetX = margin + progress * maxTravel;

      if (isActive) {
        // Snap resting position to target so there is no residual gliding from background sessions
        state.currentX = state.targetX;
        if (wrapperRef.current) {
          wrapperRef.current.style.transform = `translate3d(${state.currentX.toFixed(1)}px, 0px, 0)`;
        }

        // Clean resting front-facing state
        state.currentState = AvatarState.IDLE_FRONT;
        applyFrameVisuals();

        // Schedule peaceful blinking
        scheduleNextBlink(2400, 4800);
      } else {
        // Tab / window entering background: ensure resting front-facing pose
        state.currentState = AvatarState.IDLE_FRONT;
        applyFrameVisuals();
      }
    };

    const handleVisibilityChange = () => recoverLifecycleState(!document.hidden);
    const handleWindowFocus = () => recoverLifecycleState(true);
    const handleWindowBlur = () => recoverLifecycleState(false);
    const handlePageShow = () => recoverLifecycleState(true);

    // Initialize initial position on mount
    const doc = document.documentElement;
    const initialScrollable = doc.scrollHeight - window.innerHeight;
    const initialScrollY = window.scrollY || window.pageYOffset || 0;
    const initialProgress = initialScrollable > 0 ? Math.max(0, Math.min(1, initialScrollY / initialScrollable)) : 0;
    const { margin, maxTravel } = getLayoutMetrics();
    state.currentX = margin + initialProgress * maxTravel;
    state.targetX = state.currentX;
    state.lastScrollY = initialScrollY;
    state.currentState = AvatarState.IDLE_FRONT;

    if (wrapperRef.current) {
      wrapperRef.current.style.transform = `translate3d(${state.currentX.toFixed(1)}px, 0px, 0)`;
    }
    applyFrameVisuals();
    scheduleNextBlink(2000, 4000);

    // 8. Temporary Animation Diagnostics on window (inspectable via DevTools)
    (window as any).__ROBOT_AVATAR_DEBUG__ = {
      getState: () => ({
        state: state.currentState,
        direction:
          state.currentState === AvatarState.WALKING_RIGHT
            ? 'right'
            : state.currentState === AvatarState.WALKING_LEFT
            ? 'left'
            : 'idle',
        isAnimating: state.rafId !== null,
        isDocumentVisible: !document.hidden,
        isBlinking: state.blinkActive,
        currentFrame: state.walkFrameIndex,
        lastActivity: state.lastActivityTime,
        lastScrollY: state.lastScrollY,
        windowScrollY: window.scrollY || window.pageYOffset || 0,
        activityToken: state.activityToken,
        currentX: state.currentX,
        targetX: state.targetX,
        domSrc: imgRef.current ? imgRef.current.src : null,
      }),
      triggerBlink: () => triggerBlink(),
      resetToIdle: () => {
        state.activityToken++;
        if (state.stopTimer !== null) {
          clearTimeout(state.stopTimer);
          state.stopTimer = null;
        }
        setAvatarState(AvatarState.IDLE_FRONT);
      },
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleWindowFocus);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      cancelBlink();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleWindowFocus);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('pageshow', handlePageShow);
      mediaQuery.removeEventListener('change', handleMotionChange);
      if (state.stopTimer !== null) {
        clearTimeout(state.stopTimer);
      }
      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId);
      }
      delete (window as any).__ROBOT_AVATAR_DEBUG__;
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
        {/* Natural Idle Eye Blinking Overlay */}
        <div
          ref={blinkOverlayRef}
          className="robot-avatar-blink-overlay"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 406 460"
            className="robot-avatar-blink-svg"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <clipPath id="robot-left-eye-clip">
                <circle cx="112.5" cy="120" r="54.5" />
              </clipPath>
              <clipPath id="robot-right-eye-clip">
                <circle cx="286.5" cy="120" r="54.5" />
              </clipPath>
              <linearGradient id="robot-eyelid-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F4F6F9" />
                <stop offset="45%" stopColor="#E2E6EE" />
                <stop offset="100%" stopColor="#CCD2DD" />
              </linearGradient>
            </defs>

            {/* Left Eyelid */}
            <g clipPath="url(#robot-left-eye-clip)">
              <g className="robot-eyelid robot-eyelid-left">
                <circle cx="112.5" cy="120" r="55" fill="url(#robot-eyelid-grad)" />
                {/* Cute closed-eye seam curve */}
                <path
                  d="M 83 120 Q 112.5 137 142 120"
                  fill="none"
                  stroke="#383D47"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 84 121 Q 112.5 138 141 121"
                  fill="none"
                  stroke="#CAD0DD"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* Right Eyelid */}
            <g clipPath="url(#robot-right-eye-clip)">
              <g className="robot-eyelid robot-eyelid-right">
                <circle cx="286.5" cy="120" r="55" fill="url(#robot-eyelid-grad)" />
                {/* Cute closed-eye seam curve */}
                <path
                  d="M 257 120 Q 286.5 137 316 120"
                  fill="none"
                  stroke="#383D47"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 258 121 Q 286.5 138 315 121"
                  fill="none"
                  stroke="#CAD0DD"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </g>
            </g>
          </svg>
        </div>
      </div>
    </aside>
  );
};

// Export memoized component to isolate from unnecessary parent re-renders
export const RobotAvatar = memo(RobotAvatarComponent);
export default RobotAvatar;
