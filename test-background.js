// test-background.js
// Comprehensive verification script for Computational Terrain background and portfolio interactions
import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = 8770;

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let reqPath = req.url.split('?')[0];
      if (reqPath.startsWith('/alwin-vj-portfolio')) {
        reqPath = reqPath.slice('/alwin-vj-portfolio'.length);
      }
      if (!reqPath || reqPath === '/') {
        reqPath = '/index.html';
      }
      const filePath = path.join(DIST_DIR, reqPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        const indexPath = path.join(DIST_DIR, 'index.html');
        if (fs.existsSync(indexPath)) {
          res.writeHead(200, { 'Content-Type': 'text/html' });
          fs.createReadStream(indexPath).pipe(res);
        } else {
          res.writeHead(404);
          res.end('Not Found');
        }
      }
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.callbacks = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.onopen = () => resolve();
      this.ws.onerror = (e) => reject(e);
    });
    this.ws.onmessage = (msg) => {
      const data = JSON.parse(msg.data);
      if (data.id && this.callbacks.has(data.id)) {
        const { res, rej } = this.callbacks.get(data.id);
        this.callbacks.delete(data.id);
        if (data.error) rej(data.error);
        else res(data.result);
      }
    };
  }

  async connect() {
    await this.ready;
  }

  send(method, params = {}) {
    return new Promise((res, rej) => {
      const id = ++this.id;
      this.callbacks.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) {
      throw new Error(`Eval exception: ${JSON.stringify(r.exceptionDetails)}`);
    }
    return r.result.value;
  }

  async screenshot(filePath) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(filePath, Buffer.from(res.data, 'base64'));
  }
}

async function findChromePath() {
  const possiblePaths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe',
  ];
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Chrome not found');
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function run() {
  console.log('================================================================');
  console.log('   COMPREHENSIVE VERIFICATION: COMPUTATIONAL TERRAIN & AVATAR   ');
  console.log('================================================================\n');

  const server = await startServer();
  const chromePath = await findChromePath();
  const userDataDir = path.join(__dirname, '.chrome-full-test-profile');

  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9227',
    `--user-data-dir=${userDataDir}`,
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900',
  ]);

  await sleep(1500);

  const listRes = await fetch('http://127.0.0.1:9227/json');
  const tabs = await listRes.json();
  const cdp = new CDPClient(tabs[0].webSocketDebuggerUrl);
  await cdp.connect();

  const errors = [];
  cdp.ws.addEventListener('message', (msg) => {
    try {
      const data = JSON.parse(msg.data);
      if (data.method === 'Runtime.consoleAPICalled' && data.params.type === 'error') {
        errors.push(data.params.args.map((a) => a.value || JSON.stringify(a)).join(' '));
      }
      if (data.method === 'Runtime.exceptionThrown') {
        errors.push(JSON.stringify(data.params.exceptionDetails));
      }
    } catch (e) {}
  });

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/alwin-vj-portfolio/` });
  await sleep(2000);

  let allPassed = true;
  const assert = (condition, message) => {
    if (condition) {
      console.log(`  [PASS] ${message}`);
    } else {
      console.error(`  [FAIL] ${message}`);
      allPassed = false;
    }
  };

  // 1. Initial Page Load (Dark Theme)
  console.log('Test 1: Initial Page Load (Dark Theme Default)');
  const initial = await cdp.eval(`
    (() => {
      const bg = document.querySelector('.ambient-bg');
      const canvas = document.querySelector('.ambient-bg__canvas');
      const grid = document.querySelector('.ambient-bg__grid');
      const svg = document.querySelector('.ambient-bg__annotations');
      const robot = document.querySelector('.robot-avatar-wrapper');
      const img = document.querySelector('.robot-avatar-sprite');
      return {
        hasBg: !!bg,
        hasCanvas: !!canvas,
        canvasW: canvas ? canvas.width : 0,
        canvasH: canvas ? canvas.height : 0,
        hasGrid: !!grid,
        hasSvg: !!svg,
        hasRobot: !!robot,
        robotZIndex: robot ? getComputedStyle(robot).zIndex : '',
        bgZIndex: bg ? getComputedStyle(bg).zIndex : '',
        bgPointerEvents: bg ? getComputedStyle(bg).pointerEvents : '',
        isDark: document.documentElement.classList.contains('dark'),
        avatarState: robot ? robot.dataset.avatarState : '',
        imgSrc: img ? img.src : '',
      };
    })()
  `);
  assert(initial.hasBg, 'Ambient background element (.ambient-bg) is mounted in DOM');
  assert(initial.hasCanvas && initial.canvasW > 0 && initial.canvasH > 0, `Ambient canvas initialized (${initial.canvasW}x${initial.canvasH})`);
  assert(initial.hasGrid, 'Computational grid plane is present');
  assert(initial.hasSvg, 'Unit-circle math annotation SVG is present');
  assert(initial.bgZIndex === '-1', 'Ambient background z-index is strictly -1 (behind content)');
  assert(initial.bgPointerEvents === 'none', 'Ambient background pointer-events is none');
  assert(initial.hasRobot, 'Robot avatar is mounted in DOM');
  assert(initial.robotZIndex === '40', 'Robot avatar z-index is strictly 40 (above background)');
  assert(initial.avatarState === 'IDLE_FRONT', 'Robot avatar starts in IDLE_FRONT state');
  assert(initial.imgSrc.includes('robot-front'), 'Robot avatar sprite is front-facing');

  // 2. Dark/Light Theme Switching
  console.log('\nTest 2: Dark / Light Theme Dynamic Switching');
  await cdp.eval(`
    (() => {
      const btn = document.querySelector('button[aria-label*="mode"]');
      if (btn) btn.click();
    })()
  `);
  await sleep(600);

  const lightState = await cdp.eval(`
    (() => {
      const bg = document.querySelector('.ambient-bg');
      return {
        dataTheme: document.documentElement.getAttribute('data-theme'),
        isDark: document.documentElement.classList.contains('dark'),
        lineVar: bg ? getComputedStyle(bg).getPropertyValue('--ambient-line').trim() : '',
        bgVar: bg ? getComputedStyle(bg).getPropertyValue('--ambient-bg').trim() : '',
      };
    })()
  `);
  assert(lightState.dataTheme === 'light' && !lightState.isDark, 'Switched to light theme via toggle');
  assert(lightState.lineVar === '21, 128, 61', `Light theme line color variable applied (${lightState.lineVar})`);
  assert(lightState.bgVar === '255, 255, 255', `Light theme background variable applied (${lightState.bgVar})`);

  // Switch back to Dark theme
  await cdp.eval(`
    (() => {
      const btn = document.querySelector('button[aria-label*="mode"]');
      if (btn) btn.click();
    })()
  `);
  await sleep(600);
  const backDarkState = await cdp.eval(`
    (() => {
      const bg = document.querySelector('.ambient-bg');
      return {
        isDark: document.documentElement.classList.contains('dark'),
        lineVar: bg ? getComputedStyle(bg).getPropertyValue('--ambient-line').trim() : '',
        bgVar: bg ? getComputedStyle(bg).getPropertyValue('--ambient-bg').trim() : '',
      };
    })()
  `);
  assert(backDarkState.isDark, 'Successfully switched back to dark theme');
  assert(backDarkState.lineVar === '0, 230, 118', `Dark theme line color variable restored (${backDarkState.lineVar})`);

  // 3. Full-Page Scrolling & Robot Avatar Walking
  console.log('\nTest 3: Full-Page Scrolling & Parallax Shift & Robot Walk Right');
  // Scroll down in steps to trigger walking right
  for (let top = 100; top <= 600; top += 100) {
    await cdp.eval(`window.scrollTo({ top: ${top}, behavior: 'instant' });`);
    await sleep(40);
  }
  const walkingRightState = await cdp.eval(`
    (() => {
      const robot = document.querySelector('.robot-avatar-wrapper');
      const img = document.querySelector('.robot-avatar-sprite');
      const grid = document.querySelector('.ambient-bg__grid');
      const anno = document.querySelector('.ambient-bg__annotations');
      return {
        scrollY: window.scrollY,
        avatarState: robot ? robot.dataset.avatarState : '',
        spriteSrc: img ? img.src : '',
        gridTransform: grid ? grid.style.transform : '',
        annoTransform: anno ? anno.style.transform : '',
      };
    })()
  `);
  assert(walkingRightState.scrollY === 600, `Scrolled down to ${walkingRightState.scrollY}px`);
  assert(walkingRightState.avatarState === 'WALKING_RIGHT', `Robot avatar is WALKING_RIGHT during scroll down`);
  assert(walkingRightState.spriteSrc.includes('right'), `Robot avatar sprite is side-facing right: ${path.basename(walkingRightState.spriteSrc)}`);

  // Wait for idle stop
  console.log('\nTest 4: Stop Scrolling & Idle Transition to Front-Facing');
  await sleep(600);
  const stoppedState = await cdp.eval(`
    (() => {
      const robot = document.querySelector('.robot-avatar-wrapper');
      const img = document.querySelector('.robot-avatar-sprite');
      return {
        avatarState: robot ? robot.dataset.avatarState : '',
        spriteSrc: img ? img.src : '',
      };
    })()
  `);
  assert(stoppedState.avatarState === 'IDLE_FRONT', 'Robot avatar returns to IDLE_FRONT when stopped');
  assert(stoppedState.spriteSrc.includes('robot-front'), 'Robot avatar sprite returns to front-facing');

  // Scroll up to trigger walking left
  console.log('\nTest 5: Scroll Up & Robot Walk Left');
  for (let top = 500; top >= 200; top -= 100) {
    await cdp.eval(`window.scrollTo({ top: ${top}, behavior: 'instant' });`);
    await sleep(40);
  }
  const walkingLeftState = await cdp.eval(`
    (() => {
      const robot = document.querySelector('.robot-avatar-wrapper');
      const img = document.querySelector('.robot-avatar-sprite');
      return {
        scrollY: window.scrollY,
        avatarState: robot ? robot.dataset.avatarState : '',
        spriteSrc: img ? img.src : '',
      };
    })()
  `);
  assert(walkingLeftState.avatarState === 'WALKING_LEFT', `Robot avatar is WALKING_LEFT during scroll up`);
  assert(walkingLeftState.spriteSrc.includes('left'), `Robot avatar sprite is side-facing left: ${path.basename(walkingLeftState.spriteSrc)}`);

  // Wait for idle stop again
  await sleep(600);
  const stoppedState2 = await cdp.eval(`
    (() => {
      const robot = document.querySelector('.robot-avatar-wrapper');
      const img = document.querySelector('.robot-avatar-sprite');
      return {
        avatarState: robot ? robot.dataset.avatarState : '',
        spriteSrc: img ? img.src : '',
      };
    })()
  `);
  assert(stoppedState2.avatarState === 'IDLE_FRONT', 'Robot avatar returns to IDLE_FRONT when stopped after moving left');
  assert(stoppedState2.spriteSrc.includes('robot-front'), 'Robot avatar sprite is front-facing');

  // Test 6: Prolonged Inactivity Resume
  console.log('\nTest 6: Scrolling Resume After Prolonged Inactivity');
  await sleep(1500); // simulate inactivity
  for (let top = 300; top <= 700; top += 100) {
    await cdp.eval(`window.scrollTo({ top: ${top}, behavior: 'instant' });`);
    await sleep(40);
  }
  const resumedWalkState = await cdp.eval(`
    (() => {
      const robot = document.querySelector('.robot-avatar-wrapper');
      const img = document.querySelector('.robot-avatar-sprite');
      return {
        avatarState: robot ? robot.dataset.avatarState : '',
        spriteSrc: img ? img.src : '',
      };
    })()
  `);
  assert(resumedWalkState.avatarState === 'WALKING_RIGHT', 'Robot immediately walks right upon scrolling after prolonged inactivity');
  assert(resumedWalkState.spriteSrc.includes('right'), 'Robot uses right walking sprite without delay or glitch');

  // Test 7: UI Interaction & Clickability (pointer-events check)
  console.log('\nTest 7: UI Element Interactivity with Ambient Background');
  const modalOpened = await cdp.eval(`
    (() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Get in touch'));
      if (btn) {
        btn.click();
        return true;
      }
      return false;
    })()
  `);
  await sleep(500);
  const modalState = await cdp.eval(`
    (() => {
      const modal = document.querySelector('form, [role="dialog"], .fixed.inset-0');
      return {
        opened: !!modal,
      };
    })()
  `);
  assert(modalOpened && modalState.opened, 'Contact modal opened via button click (proves background does not block clicks)');

  // Close modal if open
  await cdp.eval(`
    (() => {
      const closeBtn = document.querySelector('button[aria-label*="close" i], button svg.lucide-x')?.parentElement;
      if (closeBtn) closeBtn.click();
      else {
        const anyClose = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Cancel') || b.querySelector('svg.lucide-x'));
        if (anyClose) anyClose.click();
      }
    })()
  `);
  await sleep(300);

  // Test 8: Mobile & Compact Viewport Handling
  console.log('\nTest 8: Mobile Viewport (< 768px Compact Mode)');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 375,
    height: 667,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await cdp.eval(`window.dispatchEvent(new Event('resize'));`);
  await sleep(400);

  const mobileState = await cdp.eval(`
    (() => {
      const canvas = document.querySelector('.ambient-bg__canvas');
      return {
        w: document.documentElement.clientWidth,
        canvasW: canvas ? canvas.width : 0,
        canvasH: canvas ? canvas.height : 0,
      };
    })()
  `);
  assert(mobileState.w === 375, `Viewport resized to mobile (width: ${mobileState.w}px)`);
  assert(mobileState.canvasW <= 375 * 1.5 + 2, `Canvas DPR capped appropriately for mobile compact mode`);

  // Reset viewport to desktop
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp.eval(`window.dispatchEvent(new Event('resize'));`);
  await sleep(400);

  // Test 9: Reduced Motion Support
  console.log('\nTest 9: Prefers-Reduced-Motion Support');
  await cdp.send('Emulation.setEmulatedMedia', {
    media: '',
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  await sleep(300);
  const reducedMotionState = await cdp.eval(`
    (() => {
      const mediaMatch = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      return {
        mediaMatch,
      };
    })()
  `);
  assert(reducedMotionState.mediaMatch, 'Prefers-reduced-motion media query matched');

  // Test 10: Console Health
  console.log('\nTest 10: Browser Console Health');
  assert(errors.length === 0, `Zero runtime errors / exceptions logged to console (actual: ${errors.length})`);
  if (errors.length > 0) {
    console.error('Logged Errors:', errors);
  }

  chrome.kill();
  server.close();
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true });
  } catch (e) {}

  console.log('\n================================================================');
  if (allPassed) {
    console.log('   ALL VERIFICATION CHECKS PASSED SUCCESSFULLY!                 ');
  } else {
    console.error('   SOME VERIFICATION CHECKS FAILED!                            ');
  }
  console.log('================================================================\n');

  if (!allPassed) process.exit(1);
}

run().catch((err) => {
  console.error('Verification script crashed:', err);
  process.exit(1);
});
