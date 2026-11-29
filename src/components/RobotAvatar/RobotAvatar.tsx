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

const RIGHT_FRAMES = [walk1Right, walk2Right, walk3Right, walk4Right];
const LEFT_FRAMES = [walk1Left, walk2Left, walk3Left, walk4Left];

export const RobotAvatar: React.FC = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    currentX: 24,
    targetX: 24,
    direction: 'right' as 'right' | 'left',
    isWalking: false,
    walkFrameIndex: 0,
    accumulatedDistance: 0,
    lastScrollY: 0,
    stopTimeout: null as number | null,
    rafId: null as number | null,
    prefersReducedMotion: false,
  });

  useEffect(() => {
    // 1. Check prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    stateRef.current.prefersReducedMotion = mediaQuery.matches;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      stateRef.current.prefersReducedMotion = e.matches;
    };
    mediaQuery.addEventListener('change', handleMotionChange);

    // 2. Preload all frame images for instant switching without lag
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

    const updateFrameImage = () => {
      if (!imgRef.current) return;
      const { isWalking, direction, walkFrameIndex } = stateRef.current;

      let src: string;
      if (!isWalking) {
        // Face the user directly (front-facing) whenever standing still
        src = frontFacingImg;
      } else {
        // Directional side-facing frame while actively walking
        src = direction === 'right' ? RIGHT_FRAMES[walkFrameIndex] : LEFT_FRAMES[walkFrameIndex];
      }

      if (imgRef.current.src !== src && !imgRef.current.src.endsWith(src)) {
        imgRef.current.src = src;
      }

      if (shadowRef.current) {
        const isLifted = isWalking && (walkFrameIndex === 1 || walkFrameIndex === 3);
        shadowRef.current.style.transform = isLifted
          ? 'translateX(-50%) scale(0.85)'
          : 'translateX(-50%) scale(1)';
        shadowRef.current.style.opacity = isLifted ? '0.7' : '1';
      }
    };

    const renderTick = () => {
      const state = stateRef.current;

      if (!state.prefersReducedMotion && wrapperRef.current) {
        // Smoothly interpolate currentX toward targetX
        const dx = state.targetX - state.currentX;
        if (Math.abs(dx) > 0.1) {
          state.currentX += dx * 0.28;
        } else {
          state.currentX = state.targetX;
        }

        // Bobbing bounce during walk
        const isLifted = state.isWalking && (state.walkFrameIndex === 1 || state.walkFrameIndex === 3);
        const bounceY = isLifted ? -3.5 : 0;

        wrapperRef.current.style.transform = `translate3d(${state.currentX.toFixed(1)}px, ${bounceY}px, 0)`;
      }

      updateFrameImage();

      // Continue animation loop if still moving or walking
      const isMoving = Math.abs(state.targetX - state.currentX) > 0.1;
      if (isMoving || state.isWalking) {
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

    const handleScroll = () => {
      const state = stateRef.current;
      const doc = document.documentElement;
      const scrollableHeight = doc.scrollHeight - window.innerHeight;
      const currentScrollY = window.scrollY || window.pageYOffset || 0;
      const progress = scrollableHeight > 0 ? Math.max(0, Math.min(1, currentScrollY / scrollableHeight)) : 0;

      const deltaY = currentScrollY - state.lastScrollY;

      // Update direction if scrolled by more than threshold
      if (deltaY > 1.2) {
        state.direction = 'right';
      } else if (deltaY < -1.2) {
        state.direction = 'left';
      }

      // Step walk frame based on scroll distance delta
      const absDelta = Math.abs(deltaY);
      if (absDelta > 0.8) {
        state.isWalking = true;
        state.accumulatedDistance += absDelta;
        const pxPerStep = 24; // Smooth walk step every 24px of scroll
        if (state.accumulatedDistance >= pxPerStep) {
          const steps = Math.floor(state.accumulatedDistance / pxPerStep);
          state.walkFrameIndex = (state.walkFrameIndex + steps) % 4;
          state.accumulatedDistance %= pxPerStep;
        }

        // Reset stationary timeout
        if (state.stopTimeout !== null) {
          clearTimeout(state.stopTimeout);
        }
        state.stopTimeout = window.setTimeout(() => {
          state.isWalking = false;
          state.stopTimeout = null;
          updateFrameImage();
          scheduleTick();
        }, 120);
      }

      state.lastScrollY = currentScrollY;

      // Calculate horizontal target position
      const { margin, maxTravel } = getLayoutMetrics();
      state.targetX = margin + progress * maxTravel;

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
      scheduleTick();
    };

    // Initialize initial position
    const doc = document.documentElement;
    const initialScrollable = doc.scrollHeight - window.innerHeight;
    const initialScrollY = window.scrollY || window.pageYOffset || 0;
    const initialProgress = initialScrollable > 0 ? Math.max(0, Math.min(1, initialScrollY / initialScrollable)) : 0;
    const { margin, maxTravel } = getLayoutMetrics();
    stateRef.current.currentX = margin + initialProgress * maxTravel;
    stateRef.current.targetX = stateRef.current.currentX;
    stateRef.current.lastScrollY = initialScrollY;

    if (wrapperRef.current) {
      wrapperRef.current.style.transform = `translate3d(${stateRef.current.currentX.toFixed(1)}px, 0px, 0)`;
    }
    updateFrameImage();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      mediaQuery.removeEventListener('change', handleMotionChange);
      if (stateRef.current.stopTimeout !== null) {
        clearTimeout(stateRef.current.stopTimeout);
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
    >
      <div className="robot-avatar-container">
        <div ref={shadowRef} className="robot-avatar-shadow" aria-hidden="true" />
        <img
          ref={imgRef}
          src={frontFacingImg}
          alt="Animated chibi robot companion walking across the screen with scroll"
          className="robot-avatar-sprite"
          draggable={false}
        />
      </div>
    </aside>
  );
};

export default RobotAvatar;
