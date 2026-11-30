import React, { useEffect, useRef, memo } from 'react';
import './AmbientBackground.css';

/**
 * AmbientBackground — "Computational Terrain"
 *
 * A fixed, full-viewport atmosphere that sits behind every section:
 *   1. Far plane:   a computational grid + unit-circle / crosshair annotations (CSS + one SVG)
 *   2. Mid plane:   twisted streamline ribbons (canvas)
 *   3. Near plane:  a perspective wave surface drawn as hidden-line contours with a
 *                   mesh grid that bends with the waves, and a sparse neural graph
 *                   whose nodes ride on the surface and pass slow signals (canvas)
 *   4. Veil:        vignette + calm band at the bottom edge so text and the robot stay clear
 *
 * Performance: one <canvas>, ~30fps cap, DPR capped, paused when the tab is hidden,
 * fully static under prefers-reduced-motion. pointer-events: none everywhere.
 * Completely independent from RobotAvatar (no shared state, refs or styles).
 */

type Palette = {
  bg: string;
  line: [number, number, number];
  node: [number, number, number];
  lineMin: number;
  lineMax: number;
  meshAlpha: number;
  ribbonAlpha: number;
  nodeAlpha: number;
};

const DARK: Palette = {
  bg: '#020D08',
  line: [0, 230, 118],
  node: [0, 255, 136],
  lineMin: 0.03,
  lineMax: 0.28,
  meshAlpha: 0.32,
  ribbonAlpha: 0.1,
  nodeAlpha: 0.7,
};

const LIGHT: Palette = {
  bg: '#FFFFFF',
  line: [21, 128, 61],
  node: [21, 128, 61],
  lineMin: 0.03,
  lineMax: 0.22,
  meshAlpha: 0.32,
  ribbonAlpha: 0.07,
  nodeAlpha: 0.6,
};

const FRAME_MS = 1000 / 30;

// Deterministic PRNG so the neural graph is identical on every visit
const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const rgba = (c: [number, number, number], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;

const AmbientBackgroundComponent: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const annoRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motionQuery.matches;

    // Determine initial palette synchronised with localStorage and document classes
    const getActivePalette = (): Palette => {
      const root = document.documentElement;
      if (root.classList.contains('dark') || root.getAttribute('data-theme') === 'dark') {
        return DARK;
      }
      if (root.getAttribute('data-theme') === 'light') {
        return LIGHT;
      }
      const savedTheme = localStorage.getItem('portfolio-theme');
      if (savedTheme === 'light') return LIGHT;
      if (savedTheme === 'dark') return DARK;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? DARK : LIGHT;
    };

    let palette: Palette = getActivePalette();

    let w = 0;
    let h = 0;
    let rows = 40;
    let cols = 88;
    let compact = false;
    let px: Float32Array = new Float32Array(0);
    let py: Float32Array = new Float32Array(0);
    let ph: Float32Array = new Float32Array(0);

    // Neural graph defined in mesh-index space so nodes ride the waves
    type Node = { r: number; c: number; size: number };
    type Edge = { a: number; b: number; pulse: boolean; offset: number };
    let nodes: Node[] = [];
    let edges: Edge[] = [];

    const buildGraph = () => {
      const rand = mulberry32(1729);
      const count = compact ? 8 : 16;
      nodes = [];
      for (let i = 0; i < count; i++) {
        nodes.push({
          r: Math.floor(rows * 0.22 + rand() * rows * 0.5),
          // bias nodes toward the right half, away from the text column
          c: Math.floor(cols * (0.58 + rand() * 0.38)),
          size: 1.3 + rand() * 1.4,
        });
      }
      edges = [];
      const seen = new Set<string>();
      nodes.forEach((n, i) => {
        const nearest = nodes
          .map((m, j) => ({ j, d: Math.hypot((m.r - n.r) * 1.6, m.c - n.c) }))
          .filter((x) => x.j !== i)
          .sort((p, q) => p.d - q.d)
          .slice(0, 2);
        nearest.forEach(({ j, d }) => {
          const key = i < j ? `${i}-${j}` : `${j}-${i}`;
          if (seen.has(key) || d > cols * 0.28) return;
          seen.add(key);
          edges.push({ a: i, b: j, pulse: rand() < 0.35, offset: rand() });
        });
      });
    };

    const resize = () => {
      const nw = document.documentElement.clientWidth;
      const nh = window.innerHeight;
      // Ignore small height-only changes (mobile URL bar) to avoid re-layout thrash
      if (nw === w && Math.abs(nh - h) < 120 && h !== 0) return;
      w = nw;
      h = Math.max(nh, h && nw === w ? h : 0, nh);
      compact = w < 768;
      rows = compact ? 34 : 58;
      cols = compact ? 56 : 96;
      const dpr = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 1.25);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      px = new Float32Array(rows * cols);
      py = new Float32Array(rows * cols);
      ph = new Float32Array(rows * cols);
      gradCache.clear();
      buildGraph();
    };

    // ---- Height field: layered travelling waves + a drifting ridge ---------------------
    const height = (u: number, z: number, t: number, s: number) => {
      const ridgeCenter = 0.76 + 0.05 * Math.sin(t * 0.07 + s * 0.35);
      const ridge = Math.exp(-((u - ridgeCenter) ** 2) / 0.03) * (0.8 + 0.2 * Math.sin(z * 3.1 - t * 0.22 - s));
      // swells travelling toward the viewer (z), cross-waves along u, and a crest ridge on the right
      const swell = Math.sin(z * 11 - u * 2.6 + Math.sin(u * 3 + t * 0.05) * 0.8 - t * 0.28 - s * 1.4);
      return (
        0.95 * swell * (0.45 + 0.55 * Math.sin(u * 2.1 + 0.6 + t * 0.07)) +
        0.55 * Math.sin(u * 3.1 + z * 1.6 + t * 0.14 + s) +
        0.22 * Math.sin(u * 7.3 - z * 4.1 - t * 0.2) +
        1.2 * ridge
      );
    };

    const computeSurface = (t: number, s: number) => {
      const horizon = h * (compact ? 0.48 : 0.4);
      const ground = h * 1.1;
      for (let r = 0; r < rows; r++) {
        const z = r / (rows - 1);
        const depth = Math.pow(z, 1.45);
        const yBase = horizon + (ground - horizon) * depth;
        const spread = 0.8 + 0.75 * depth;
        const amp = h * (compact ? 0.035 + 0.12 * depth : 0.04 + 0.19 * depth);
        for (let c = 0; c < cols; c++) {
          const u = c / (cols - 1);
          const i = r * cols + c;
          px[i] = w * 0.5 + (u * 1.3 - 0.65) * w * spread;
          // surface rises toward the right so the dense crest stays clear of the text column
          const tilt = (u - 0.5) * h * (compact ? 0.08 : 0.2) * (1 - depth * 0.45);
          const hv = height(u, z, t, s);
          ph[i] = hv;
          py[i] = yBase - tilt - amp * hv;
        }
      }
    };

    const gradCache = new Map<string, CanvasGradient>();

    // ---- Mid plane: twisted streamline ribbons ----------------------------------------
    const drawRibbons = (t: number, s: number) => {
      const strands = compact ? 9 : 14;
      const bundles = [
        { y: 0.18, amp: 0.06, freq: 1.8, twist: 2.2, width: 0.06, speed: 0.12, dir: 1 },
        { y: 0.3, amp: 0.045, freq: 1.4, twist: 1.7, width: 0.04, speed: 0.09, dir: -1 },
      ];
      ctx.lineWidth = 1;
      bundles.forEach((b, bi) => {
        for (let k = 0; k < strands; k++) {
          const off = k / (strands - 1) - 0.5;
          const edge = 1 - Math.abs(off) * 1.4;
          // ribbons fade in from the left so the text column stays clean
          const key = `${palette.bg}|${w}|${k}`;
          let grad = gradCache.get(key);
          if (!grad) {
            grad = ctx.createLinearGradient(0, 0, w, 0);
            const a = palette.ribbonAlpha * (0.45 + 0.55 * edge);
            grad.addColorStop(0, rgba(palette.line, 0));
            grad.addColorStop(compact ? 0.3 : 0.42, rgba(palette.line, a * 0.25));
            grad.addColorStop(compact ? 0.75 : 0.7, rgba(palette.line, a));
            grad.addColorStop(1, rgba(palette.line, a * 0.8));
            gradCache.set(key, grad);
          }
          ctx.strokeStyle = grad;
          ctx.beginPath();
          const steps = compact ? 40 : 70;
          for (let j = 0; j <= steps; j++) {
            const u = j / steps;
            const ang = u * Math.PI * 2;
            const flow = t * b.speed * b.dir + s * 0.5 + bi * 1.7;
            const center =
              h * b.y +
              h * b.amp * Math.sin(ang * b.freq * 0.5 + flow) +
              h * b.amp * 0.4 * Math.sin(ang * b.freq * 1.3 - flow * 1.4);
            const twist = 0.55 + 0.45 * Math.cos(ang * b.twist * 0.5 + flow * 1.2 + bi);
            const y = center + off * h * b.width * twist * 2;
            const x = u * w * 1.1 - w * 0.05;
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      });
    };

    // ---- Near plane: hidden-line wave surface with a bending mesh ---------------------
    const drawSurface = () => {
      const meshEvery = compact ? 4 : 6;
      for (let r = 0; r < rows; r++) {
        const z = r / (rows - 1);
        // fade in from the horizon, ease back near the viewer so the bottom stays calm
        const fadeIn = Math.min(1, z / 0.35);
        const fadeOut = 1 - Math.max(0, (z - 0.82) / 0.18) * 0.6;
        const alpha = (palette.lineMin + (palette.lineMax - palette.lineMin) * z) * fadeIn * fadeOut;
        const base = r * cols;

        // occlude everything behind this contour
        ctx.beginPath();
        ctx.moveTo(px[base], py[base]);
        for (let c = 1; c < cols; c++) ctx.lineTo(px[base + c], py[base + c]);
        // only a band below the contour needs occluding (keeps overdraw low)
        const band = h * (0.05 + 0.12 * z);
        for (let c = cols - 1; c >= 0; c -= 4) ctx.lineTo(px[base + c], Math.min(h + 2, py[base + c] + band));
        ctx.lineTo(px[base], Math.min(h + 2, py[base] + band));
        ctx.closePath();
        ctx.fillStyle = palette.bg;
        // far contours only partially occlude, so the horizon dissolves into the grid
        ctx.globalAlpha = Math.min(1, 0.12 + z / 0.3);
        ctx.fill();
        ctx.globalAlpha = 1;

        // mesh columns connecting to the previous contour (computational grid on the surface)
        if (r > 0) {
          ctx.beginPath();
          const prev = (r - 1) * cols;
          for (let c = 0; c < cols; c += meshEvery) {
            ctx.moveTo(px[prev + c], py[prev + c]);
            ctx.lineTo(px[base + c], py[base + c]);
          }
          ctx.strokeStyle = rgba(palette.line, alpha * palette.meshAlpha);
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // contour
        ctx.beginPath();
        ctx.moveTo(px[base], py[base]);
        for (let c = 1; c < cols; c++) ctx.lineTo(px[base + c], py[base + c]);
        ctx.strokeStyle = rgba(palette.line, alpha);
        ctx.lineWidth = 1;
        ctx.stroke();

        // crests catch the light: brighter segments where the surface peaks
        ctx.beginPath();
        let open = false;
        for (let c = 0; c < cols; c++) {
          const i = base + c;
          if (ph[i] > 0.85) {
            if (!open) ctx.moveTo(px[i], py[i]);
            else ctx.lineTo(px[i], py[i]);
            open = true;
          } else {
            open = false;
          }
        }
        ctx.strokeStyle = rgba(palette.line, Math.min(1, alpha * 1.5));
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    };

    // ---- Neural graph riding on the surface --------------------------------------------
    const drawGraph = (t: number) => {
      const pos = nodes.map((n) => {
        const i = n.r * cols + n.c;
        return { x: px[i], y: py[i], z: n.r / (rows - 1), size: n.size };
      });
      ctx.lineWidth = 1;
      edges.forEach((e) => {
        const a = pos[e.a];
        const b = pos[e.b];
        const za = (a.z + b.z) / 2;
        ctx.strokeStyle = rgba(palette.node, palette.nodeAlpha * 0.16 * (0.4 + za));
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        if (e.pulse && !reduced) {
          const k = (t * 0.12 + e.offset) % 1;
          const ease = k * k * (3 - 2 * k);
          ctx.fillStyle = rgba(palette.node, palette.nodeAlpha * 0.9 * Math.sin(Math.PI * k));
          ctx.beginPath();
          ctx.arc(a.x + (b.x - a.x) * ease, a.y + (b.y - a.y) * ease, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      pos.forEach((p) => {
        const s = p.size * (0.7 + p.z * 0.6);
        ctx.strokeStyle = rgba(palette.node, palette.nodeAlpha * 0.25);
        ctx.beginPath();
        ctx.arc(p.x, p.y, s + 3.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = palette.bg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, s + 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(palette.node, palette.nodeAlpha * (0.55 + 0.45 * p.z));
        ctx.beginPath();
        ctx.arc(p.x, p.y, s, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    // ---- Loop -------------------------------------------------------------------------
    let raf = 0;
    let last = 0;
    let scrollY = window.scrollY;
    let smoothScroll = scrollY;
    const start = performance.now();
    let lastGrid = NaN;
    let lastAnno = NaN;
    const frozenT = 12.0; // a pleasing static composition for reduced motion

    const render = (now: number) => {
      const t = reduced ? frozenT : (now - start) / 1000 + 12;
      const s = reduced ? 0 : smoothScroll * 0.0012;
      ctx.clearRect(0, 0, w, h);
      computeSurface(t, s);
      drawRibbons(t, s);
      drawSurface();
      drawGraph(t);
      // far-plane parallax (grid + annotations): transform-only, written only when it changes
      const sy = reduced ? 0 : smoothScroll;
      const gridShift = Math.round(((-sy * 0.05) % 96) * 2) / 2;
      const annoShift = Math.round(-sy * 0.025 * 2) / 2;
      if (gridShift !== lastGrid && gridRef.current) {
        gridRef.current.style.transform = `translate3d(0, ${gridShift}px, 0)`;
        lastGrid = gridShift;
      }
      if (annoShift !== lastAnno && annoRef.current) {
        annoRef.current.style.transform = `translate3d(0, ${annoShift}px, 0) rotate(-8deg)`;
        lastAnno = annoShift;
      }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      last = now;
      smoothScroll += (scrollY - smoothScroll) * 0.12;
      render(now);
    };

    const startLoop = () => {
      cancelAnimationFrame(raf);
      if (reduced || document.hidden) {
        render(performance.now());
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        render(performance.now());
      }, 120);
    };
    const onVisibility = () => startLoop();
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      startLoop();
    };
    const themeObserver = new MutationObserver(() => {
      palette = getActivePalette();
      gradCache.clear();
      render(performance.now());
    });

    resize();
    startLoop();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    motionQuery.addEventListener('change', onMotion);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      motionQuery.removeEventListener('change', onMotion);
      themeObserver.disconnect();
    };
  }, []);

  // Unit-circle protractor ticks, built once as a single path
  const ticks = React.useMemo(() => {
    let d = '';
    for (let a = 0; a < 360; a += 5) {
      const rad = (a * Math.PI) / 180;
      const len = a % 45 === 0 ? 14 : a % 15 === 0 ? 8 : 4;
      const r1 = 240;
      const r2 = r1 - len;
      d += `M${(Math.cos(rad) * r1).toFixed(1)} ${(Math.sin(rad) * r1).toFixed(1)}L${(Math.cos(rad) * r2).toFixed(1)} ${(Math.sin(rad) * r2).toFixed(1)}`;
    }
    return d;
  }, []);

  return (
    <div ref={rootRef} className="ambient-bg" aria-hidden="true">
      <div className="ambient-bg__grid-mask">
        <div ref={gridRef} className="ambient-bg__grid" />
      </div>
      <svg ref={annoRef} className="ambient-bg__annotations" viewBox="-300 -300 600 600" preserveAspectRatio="xMidYMid meet">
        <circle r="240" className="ambient-stroke" />
        <circle r="168" className="ambient-stroke ambient-stroke--dash" />
        <circle r="96" className="ambient-stroke" />
        <path d={ticks} className="ambient-stroke" />
        <path d="M-280 0H280M0 -280V280" className="ambient-stroke ambient-stroke--dash" />
        <path d="M0 0L170 -98" className="ambient-stroke ambient-stroke--accent" />
        <path d="M60 0A60 60 0 0 0 52 -30" className="ambient-stroke ambient-stroke--accent" />
        <circle cx="170" cy="-98" r="3" className="ambient-fill" />
        <text x="70" y="-12" className="ambient-label">θ</text>
        <text x="176" y="-104" className="ambient-label">(cos θ, sin θ)</text>
      </svg>
      <canvas ref={canvasRef} className="ambient-bg__canvas" />
      <div className="ambient-bg__veil" />
    </div>
  );
};

export const AmbientBackground = memo(AmbientBackgroundComponent);
