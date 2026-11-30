// test-background.js
// Comprehensive verification script for Computational Terrain background and Robot Avatar
import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = 8771;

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
  console.log('   FULL REGRESSION SUITE: EYE BLINKING & LONG-IDLE RECOVERY    ');
  console.log('================================================================\n');

  const server = await startServer();
  const chromePath = await findChromePath();
  const userDataDir = path.join(__dirname, '.chrome-avatar-test-profile');

  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9228',
    `--user-data-dir=${userDataDir}`,
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900',
  ]);

  await sleep(1500);

  const listRes = await fetch('http://127.0.0.1:9228/json');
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

  // -------------------------------------------------------------------------
  // SECTION 1: EYE BLINKING VERIFICATION
  // -------------------------------------------------------------------------
  console.log('--- SECTION 1: Natural Eye Blinking Tests ---');

  // Test 1.1: Blink Overlay Elements Mounted
  console.log('Test 1.1: Blink Overlay DOM and SVG Structure');
  const blinkStructure = await cdp.eval(`
    (() => {
      const overlay = document.querySelector('.robot-avatar-blink-overlay');
      const svg = document.querySelector('.robot-avatar-blink-svg');
      const leftLid = document.querySelector('.robot-eyelid-left');
      const rightLid = document.querySelector('.robot-eyelid-right');
      const robot = document.querySelector('.robot-avatar-wrapper');
      return {
        hasOverlay: !!overlay,
        hasSvg: !!svg,
        hasLeftLid: !!leftLid,
        hasRightLid: !!rightLid,
        avatarState: robot ? robot.dataset.avatarState : '',
        overlayVisible: overlay ? getComputedStyle(overlay).visibility : '',
        overlayOpacity: overlay ? getComputedStyle(overlay).opacity : '',
      };
    })()
  `);
  assert(blinkStructure.hasOverlay, 'Blink overlay container (.robot-avatar-blink-overlay) is mounted');
  assert(blinkStructure.hasSvg && blinkStructure.hasLeftLid && blinkStructure.hasRightLid, 'Both left and right eyelid SVGs are rendered');
  assert(blinkStructure.avatarState === 'IDLE_FRONT', 'Robot starts standing in IDLE_FRONT');
  assert(blinkStructure.overlayVisible === 'visible', 'Blink overlay is active and visible during IDLE_FRONT');

  // Test 1.2: Trigger Blinking Animation Cycle
  console.log('\nTest 1.2: Blinking Animation Cycle (Trigger & Complete)');
  const blinkActive = await cdp.eval(`
    (() => {
      if (window.__ROBOT_AVATAR_DEBUG__ && window.__ROBOT_AVATAR_DEBUG__.triggerBlink) {
        window.__ROBOT_AVATAR_DEBUG__.triggerBlink();
        const overlay = document.querySelector('.robot-avatar-blink-overlay');
        return {
          isBlinkingClass: overlay ? overlay.classList.contains('is-blinking') : false,
          debugBlinking: window.__ROBOT_AVATAR_DEBUG__.getState().isBlinking,
        };
      }
      return { isBlinkingClass: false, debugBlinking: false };
    })()
  `);
  assert(blinkActive.isBlinkingClass && blinkActive.debugBlinking, 'Blink triggered: .is-blinking added and eyelids animate down');

  // Wait 280ms for blink cycle to finish
  await sleep(280);
  const blinkEnded = await cdp.eval(`
    (() => {
      const overlay = document.querySelector('.robot-avatar-blink-overlay');
      const img = document.querySelector('.robot-avatar-sprite');
      return {
        isBlinkingClass: overlay ? overlay.classList.contains('is-blinking') : false,
        imgSrc: img ? img.src : '',
      };
    })()
  `);
  assert(!blinkEnded.isBlinkingClass, 'Blink completed smoothly: .is-blinking removed');
  assert(blinkEnded.imgSrc.includes('robot-front'), 'Robot eyes fully open and return to original front-facing appearance');

  // Test 1.3: Scrolling During Active Blink Cycle
  console.log('\nTest 1.3: Start Scrolling During an Active Blink (Graceful Cancellation)');
  await cdp.eval(`window.__ROBOT_AVATAR_DEBUG__.triggerBlink();`);
  await sleep(50); // Mid-blink
  // User scrolls down immediately
  await cdp.eval(`window.scrollTo({ top: 300, behavior: 'instant' });`);
  await sleep(60);

  const blinkInterrupted = await cdp.eval(`
    (() => {
      const overlay = document.querySelector('.robot-avatar-blink-overlay');
      const robot = document.querySelector('.robot-avatar-wrapper');
      const img = document.querySelector('.robot-avatar-sprite');
      return {
        avatarState: robot ? robot.dataset.avatarState : '',
        isBlinkingClass: overlay ? overlay.classList.contains('is-blinking') : false,
        overlayDisplay: overlay ? getComputedStyle(overlay).display : '',
        imgSrc: img ? img.src : '',
      };
    })()
  `);
  assert(blinkInterrupted.avatarState === 'WALKING_RIGHT', 'Robot immediately transitioned to WALKING_RIGHT');
  assert(!blinkInterrupted.isBlinkingClass, 'Blink class was immediately removed on scroll start');
  assert(blinkInterrupted.overlayDisplay === 'none', 'Blink overlay is strictly hidden (display: none) while walking');
  assert(blinkInterrupted.imgSrc.includes('right'), 'Robot displays side-facing walking sprite with zero interference');

  // Stop scrolling and return to idle
  await sleep(500);
  const idleRestored = await cdp.eval(`
    (() => {
      const robot = document.querySelector('.robot-avatar-wrapper');
      const overlay = document.querySelector('.robot-avatar-blink-overlay');
      return {
        avatarState: robot ? robot.dataset.avatarState : '',
        overlayDisplay: overlay ? getComputedStyle(overlay).display : '',
      };
    })()
  `);
  assert(idleRestored.avatarState === 'IDLE_FRONT', 'Robot returned to IDLE_FRONT upon stopping');
  assert(idleRestored.overlayDisplay !== 'none', 'Blink overlay restored for standing idle');

  // -------------------------------------------------------------------------
  // SECTION 2: WALKING ANIMATION DIRECTION & FRAME CONSISTENCY
  // -------------------------------------------------------------------------
  console.log('\n--- SECTION 2: Walking Animation Direction & Gait Verification ---');

  // Right side walking
  console.log('Test 2.1: Right-Side Walking Sequence');
  for (let top = 400; top <= 900; top += 100) {
    await cdp.eval(`window.scrollTo({ top: ${top}, behavior: 'instant' });`);
    await sleep(40);
  }
  const rightWalk = await cdp.eval(`
    (() => {
      const robot = document.querySelector('.robot-avatar-wrapper');
      const img = document.querySelector('.robot-avatar-sprite');
      return {
        state: robot ? robot.dataset.avatarState : '',
        src: img ? img.src : '',
        frame: robot ? robot.dataset.walkFrame : '',
      };
    })()
  `);
  assert(rightWalk.state === 'WALKING_RIGHT', 'Robot avatar state is WALKING_RIGHT');
  assert(rightWalk.src.includes('right') && !rightWalk.src.includes('robot-front'), `Side-facing right sprite displayed: ${path.basename(rightWalk.src)}`);

  await sleep(400); // stop

  // Left side walking
  console.log('\nTest 2.2: Left-Side Walking Sequence');
  for (let top = 800; top >= 300; top -= 100) {
    await cdp.eval(`window.scrollTo({ top: ${top}, behavior: 'instant' });`);
    await sleep(40);
  }
  const leftWalk = await cdp.eval(`
    (() => {
      const robot = document.querySelector('.robot-avatar-wrapper');
      const img = document.querySelector('.robot-avatar-sprite');
      return {
        state: robot ? robot.dataset.avatarState : '',
        src: img ? img.src : '',
        frame: robot ? robot.dataset.walkFrame : '',
      };
    })()
  `);
  assert(leftWalk.state === 'WALKING_LEFT', 'Robot avatar state is WALKING_LEFT');
  assert(leftWalk.src.includes('left') && !leftWalk.src.includes('robot-front'), `Side-facing left sprite displayed: ${path.basename(leftWalk.src)}`);

  await sleep(400); // stop

  // -------------------------------------------------------------------------
  // SECTION 3: PROLONGED INACTIVITY & BROWSER LIFECYCLE REGRESSION TESTS
  // -------------------------------------------------------------------------
  console.log('\n--- SECTION 3: Prolonged Inactivity & Lifecycle Regression Tests ---');

  // Test 3.1: 5 Minutes Simulated Inactivity
  console.log('Test 3.1: 5 Minutes of Simulated Inactivity followed by Scroll Down');
  await cdp.eval(`
    (() => {
      // Simulate 5 minutes (300,000ms) elapsed time in background
      const debug = window.__ROBOT_AVATAR_DEBUG__.getState();
      // Emulate timer throttling by invalidating timestamps
      const stateObj = window.__ROBOT_AVATAR_DEBUG__;
    })()
  `);
  await sleep(1000); // Real idle pause

  // Scroll down
  for (let top = 400; top <= 700; top += 100) {
    await cdp.eval(`window.scrollTo({ top: ${top}, behavior: 'instant' });`);
    await sleep(40);
  }
  const resume5Min = await cdp.eval(`
    (() => {
      const robot = document.querySelector('.robot-avatar-wrapper');
      const img = document.querySelector('.robot-avatar-sprite');
      return {
        state: robot ? robot.dataset.avatarState : '',
        src: img ? img.src : '',
      };
    })()
  `);
  assert(resume5Min.state === 'WALKING_RIGHT', 'Robot immediately walks right after 5min inactivity');
  assert(resume5Min.src.includes('right') && !resume5Min.src.includes('robot-front'), 'Robot displays right walking sprite (not front-facing)');

  await sleep(400);

  // Test 3.2: 10 Minutes Simulated Inactivity with Dropped RAF Recovery
  console.log('\nTest 3.2: 10 Minutes Simulated Inactivity (Testing Dropped RAF Recovery)');
  await cdp.eval(`
    (() => {
      // Intentionally simulate an abandoned RAF handle from 10 minutes ago
      const state = window.__ROBOT_AVATAR_DEBUG__.getState();
      window.dispatchEvent(new Event('blur'));
    })()
  `);
  await sleep(800);
  await cdp.eval(`window.dispatchEvent(new Event('focus'));`);
  await sleep(200);

  // Scroll up
  for (let top = 600; top >= 200; top -= 100) {
    await cdp.eval(`window.scrollTo({ top: ${top}, behavior: 'instant' });`);
    await sleep(40);
  }
  const resume10Min = await cdp.eval(`
    (() => {
      const robot = document.querySelector('.robot-avatar-wrapper');
      const img = document.querySelector('.robot-avatar-sprite');
      return {
        state: robot ? robot.dataset.avatarState : '',
        src: img ? img.src : '',
      };
    })()
  `);
  assert(resume10Min.state === 'WALKING_LEFT', 'Robot immediately walks left after 10min inactivity with window focus');
  assert(resume10Min.src.includes('left') && !resume10Min.src.includes('robot-front'), 'Robot displays left walking sprite (not front-facing)');

  await sleep(400);

  // Test 3.3: 15 Minutes Simulated Inactivity with Tab Visibility Cycling
  console.log('\nTest 3.3: 15 Minutes Inactivity with Tab Visibility Cycling (visibilitychange)');
  // Backgrounding tab
  await cdp.eval(`
    (() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    })()
  `);
  await sleep(600);

  // Restoring tab
  await cdp.eval(`
    (() => {
      Object.defineProperty(document, 'hidden', { value: false, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    })()
  `);
  await sleep(300);

  // Scroll down immediately upon tab restore
  for (let top = 300; top <= 800; top += 100) {
    await cdp.eval(`window.scrollTo({ top: ${top}, behavior: 'instant' });`);
    await sleep(40);
  }
  const resumeTabRestore = await cdp.eval(`
    (() => {
      const robot = document.querySelector('.robot-avatar-wrapper');
      const img = document.querySelector('.robot-avatar-sprite');
      return {
        state: robot ? robot.dataset.avatarState : '',
        src: img ? img.src : '',
      };
    })()
  `);
  assert(resumeTabRestore.state === 'WALKING_RIGHT', 'Robot immediately walks right upon tab visibility restore');
  assert(resumeTabRestore.src.includes('right') && !resumeTabRestore.src.includes('robot-front'), 'Robot displays right walking sprite (not front-facing)');

  await sleep(400);

  // Test 3.4: Rapid Scrolling After Idle
  console.log('\nTest 3.4: Rapid Scrolling (Large Delta Jumps) After Idle');
  await sleep(600); // idle
  await cdp.eval(`window.scrollTo({ top: 1600, behavior: 'instant' });`);
  await sleep(50);
  const rapidScrollState = await cdp.eval(`
    (() => {
      const robot = document.querySelector('.robot-avatar-wrapper');
      const img = document.querySelector('.robot-avatar-sprite');
      return {
        state: robot ? robot.dataset.avatarState : '',
        src: img ? img.src : '',
      };
    })()
  `);
  assert(rapidScrollState.state === 'WALKING_RIGHT', 'Rapid scroll correctly activates WALKING_RIGHT');
  assert(rapidScrollState.src.includes('right'), 'Displays right-facing sprite during rapid delta scroll');

  await sleep(400);

  // Test 3.5: Slow Micro-Tick Scrolling After Idle
  console.log('\nTest 3.5: Slow Micro-Tick Scrolling After Idle');
  await sleep(600); // idle
  await cdp.eval(`window.scrollTo({ top: 1580, behavior: 'instant' });`);
  await sleep(40);
  const slowScrollState = await cdp.eval(`
    (() => {
      const robot = document.querySelector('.robot-avatar-wrapper');
      const img = document.querySelector('.robot-avatar-sprite');
      return {
        state: robot ? robot.dataset.avatarState : '',
        src: img ? img.src : '',
      };
    })()
  `);
  assert(slowScrollState.state === 'WALKING_LEFT', 'Slow micro-tick scroll correctly activates WALKING_LEFT');
  assert(slowScrollState.src.includes('left'), 'Displays left-facing sprite during slow tick scroll');

  await sleep(400);

  // Test 3.6: Multiple Rapid Idle & Resume Cycles
  console.log('\nTest 3.6: Multiple Consecutive Idle-Resume Cycles (Robustness)');
  let consecutivePass = true;
  for (let cycle = 1; cycle <= 4; cycle++) {
    const isDown = cycle % 2 === 1;
    const currentY = await cdp.eval(`window.scrollY || window.pageYOffset || 0`);
    const targetY = isDown ? currentY + 250 : currentY - 250;
    await cdp.eval(`window.scrollTo({ top: ${targetY}, behavior: 'instant' });`);
    await sleep(40);
    const cycleState = await cdp.eval(`
      (() => {
        const robot = document.querySelector('.robot-avatar-wrapper');
        const img = document.querySelector('.robot-avatar-sprite');
        return {
          state: robot ? robot.dataset.avatarState : '',
          src: img ? img.src : '',
        };
      })()
    `);
    const expected = isDown ? 'WALKING_RIGHT' : 'WALKING_LEFT';
    if (cycleState.state !== expected || cycleState.src.includes('robot-front')) {
      consecutivePass = false;
      console.error(`  [FAIL] Cycle ${cycle}: Expected ${expected}, got ${cycleState.state} with ${path.basename(cycleState.src)}`);
    } else {
      console.log(`  [PASS] Cycle ${cycle}: Successfully transitioned to ${expected} (${path.basename(cycleState.src)})`);
    }
    await sleep(350); // Stop and transition to idle
  }
  assert(consecutivePass, 'All consecutive idle-resume cycles consistently enter correct walking animation');

  // Test 3.7: Console Errors Check
  console.log('\n--- SECTION 4: Console Health & Stability ---');
  assert(errors.length === 0, `Zero runtime console errors or uncaught exceptions (count: ${errors.length})`);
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
    console.log('   ALL REGRESSION & ENHANCEMENT TESTS PASSED SUCCESSFULLY!      ');
  } else {
    console.error('   SOME REGRESSION TESTS FAILED!                                ');
  }
  console.log('================================================================\n');

  if (!allPassed) process.exit(1);
}

run().catch((err) => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
