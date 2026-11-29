// verify-comprehensive.js
// Automated Headless Chrome test runner for Robot Avatar animation
import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = 8767;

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

async function run() {
  console.log('=== STARTING COMPREHENSIVE ROBOT AVATAR VERIFICATION ===');
  console.log('--- Starting Static Server on port ' + PORT + ' ---');
  const server = await startServer();
  const chromePath = await findChromePath();
  const userDataDir = path.join(__dirname, '.chrome-comprehensive-profile');

  console.log('--- Launching Headless Chrome ---');
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9224',
    `--user-data-dir=${userDataDir}`,
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900',
  ]);

  await new Promise(r => setTimeout(r, 1500));

  const listRes = await fetch('http://127.0.0.1:9224/json');
  const tabs = await listRes.json();
  const cdp = new CDPClient(tabs[0].webSocketDebuggerUrl);
  await cdp.connect();

  const consoleLogs = [];
  const errors = [];

  cdp.ws.addEventListener('message', (msg) => {
    try {
      const data = JSON.parse(msg.data);
      if (data.method === 'Runtime.consoleAPICalled') {
        const type = data.params.type;
        const text = data.params.args.map(a => a.value || JSON.stringify(a)).join(' ');
        if (type === 'error') errors.push(text);
        else consoleLogs.push(`[${type}] ${text}`);
      }
      if (data.method === 'Runtime.exceptionThrown') {
        errors.push(JSON.stringify(data.params.exceptionDetails));
      }
    } catch (e) {}
  });

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/alwin-vj-portfolio/` });
  await new Promise(r => setTimeout(r, 2000));

  async function getSnapshot() {
    return await cdp.eval(`
      (() => {
        const wrapper = document.querySelector('.robot-avatar-wrapper');
        const img = document.querySelector('.robot-avatar-sprite');
        const debug = window.__ROBOT_AVATAR_DEBUG__ ? window.__ROBOT_AVATAR_DEBUG__.getState() : null;
        return {
          scrollY: window.scrollY || window.pageYOffset || 0,
          avatarState: wrapper ? wrapper.dataset.avatarState : null,
          walkFrame: wrapper ? wrapper.dataset.walkFrame : null,
          imgSrc: img ? img.src : null,
          imgComplete: img ? img.complete : null,
          naturalWidth: img ? img.naturalWidth : null,
          transform: wrapper ? wrapper.style.transform : null,
          debug,
        };
      })()
    `);
  }

  async function scrollToY(targetY) {
    await cdp.eval(`window.scrollTo({ top: ${targetY}, behavior: 'instant' });`);
  }

  async function scrollSteps(deltaY, steps = 10, delayMs = 30) {
    const stepDelta = deltaY / steps;
    const initialY = await cdp.eval(`window.scrollY || window.pageYOffset || 0;`);
    for (let i = 1; i <= steps; i++) {
      await cdp.eval(`window.scrollTo({ top: ${initialY + stepDelta * i}, behavior: 'instant' });`);
      await new Promise(r => setTimeout(r, delayMs));
    }
  }

  async function simulateTabSwitch(hiddenDurationMs) {
    // Dispatch hidden
    await cdp.eval(`
      Object.defineProperty(document, 'hidden', { value: true, writable: true, configurable: true });
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', writable: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    `);
    await new Promise(r => setTimeout(r, hiddenDurationMs));
    // Dispatch visible
    await cdp.eval(`
      Object.defineProperty(document, 'hidden', { value: false, writable: true, configurable: true });
      Object.defineProperty(document, 'visibilityState', { value: 'visible', writable: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    `);
    await new Promise(r => setTimeout(r, 100));
  }

  const results = [];

  function record(id, name, pass, detail) {
    results.push({ id, name, pass, detail });
    const mark = pass ? '✅ PASS' : '❌ FAIL';
    console.log(`[${mark}] ${id}: ${name} - ${detail}`);
  }

  // --- INIT ---
  const initSnap = await getSnapshot();
  const initPass = initSnap.avatarState === 'IDLE_FRONT' && initSnap.imgSrc.includes('front');
  record('INIT', 'Initial Standing State', initPass, `state=${initSnap.avatarState}, src=${path.basename(initSnap.imgSrc)}`);

  // --- R1: Continuous downward scrolling ---
  // Start from top (0)
  await scrollToY(0);
  await new Promise(r => setTimeout(r, 200));
  let r1Violations = 0;
  for (let i = 0; i < 10; i++) {
    await scrollSteps(40, 3, 20);
    const s = await getSnapshot();
    if (s.avatarState !== 'WALKING_RIGHT' || s.imgSrc.includes('front') || s.imgSrc.includes('left')) {
      r1Violations++;
    }
  }
  record('R1', 'Continuous Downward Scrolling', r1Violations === 0, `Steps=10, Violations=${r1Violations}`);

  // --- R2: Slow downward scrolling ---
  let r2Violations = 0;
  for (let i = 0; i < 8; i++) {
    await scrollSteps(15, 2, 60);
    const s = await getSnapshot();
    if (s.avatarState !== 'WALKING_RIGHT' || s.imgSrc.includes('front')) {
      r2Violations++;
    }
  }
  record('R2', 'Slow Downward Scrolling', r2Violations === 0, `SlowSteps=8, Violations=${r2Violations}`);

  // --- R3: Fast downward scrolling ---
  let r3Violations = 0;
  for (let i = 0; i < 3; i++) {
    await scrollSteps(150, 4, 15);
    const s = await getSnapshot();
    if (s.avatarState !== 'WALKING_RIGHT' || s.imgSrc.includes('front')) {
      r3Violations++;
    }
  }
  record('R3', 'Fast Downward Scrolling', r3Violations === 0, `FastJumps=3, Violations=${r3Violations}`);

  // --- R4: Stop for 2 seconds, resume ---
  await new Promise(r => setTimeout(r, 2200));
  const r4Idle = await getSnapshot();
  await scrollSteps(120, 4, 25);
  const r4Resumed = await getSnapshot();
  const r4Pass = r4Idle.avatarState === 'IDLE_FRONT' && r4Idle.imgSrc.includes('front') &&
                 r4Resumed.avatarState === 'WALKING_RIGHT' && !r4Resumed.imgSrc.includes('front');
  record('R4', 'Stop 2s and Resume Right', r4Pass, `IdleState=${r4Idle.avatarState}, ResumedState=${r4Resumed.avatarState}`);

  // --- R5: Stop for 30 seconds, resume ---
  console.log('   Waiting 30 seconds for Test R5 long inactivity...');
  await new Promise(r => setTimeout(r, 30000));
  const r5Idle = await getSnapshot();
  await scrollSteps(150, 5, 25);
  const r5Resumed = await getSnapshot();
  const r5Pass = r5Idle.avatarState === 'IDLE_FRONT' && r5Idle.imgSrc.includes('front') &&
                 r5Resumed.avatarState === 'WALKING_RIGHT' && !r5Resumed.imgSrc.includes('front');
  record('R5', 'Stop 30s and Resume Right', r5Pass, `Idle30sState=${r5Idle.avatarState}, ResumedState=${r5Resumed.avatarState}`);

  // --- R6: Stop for 120 seconds (2 minutes), resume ---
  console.log('   Waiting 120 seconds (2 minutes) for Test R6 extended inactivity...');
  await new Promise(r => setTimeout(r, 120000));
  const r6Idle = await getSnapshot();
  await scrollSteps(150, 5, 25);
  const r6Resumed = await getSnapshot();
  const r6Pass = r6Idle.avatarState === 'IDLE_FRONT' && r6Idle.imgSrc.includes('front') &&
                 r6Resumed.avatarState === 'WALKING_RIGHT' && !r6Resumed.imgSrc.includes('front');
  record('R6', 'Stop 2 Minutes and Resume Right', r6Pass, `Idle2mState=${r6Idle.avatarState}, ResumedState=${r6Resumed.avatarState}`);

  // --- R7: Switch tabs and return ---
  await simulateTabSwitch(4000);
  await scrollSteps(150, 5, 25);
  const r7Resumed = await getSnapshot();
  const r7Pass = r7Resumed.avatarState === 'WALKING_RIGHT' && !r7Resumed.imgSrc.includes('front');
  record('R7', 'Switch Tabs and Return Right', r7Pass, `ResumedState=${r7Resumed.avatarState}, IsRightSrc=${!r7Resumed.imgSrc.includes('front')}`);

  // --- R8: Repeat stop/resume 20 times ---
  let r8Failures = 0;
  for (let c = 0; c < 20; c++) {
    await scrollSteps(30, 2, 20);
    const walking = await getSnapshot();
    if (walking.avatarState !== 'WALKING_RIGHT' || walking.imgSrc.includes('front')) r8Failures++;
    await new Promise(r => setTimeout(r, 260));
    const stopped = await getSnapshot();
    if (stopped.avatarState !== 'IDLE_FRONT' || !stopped.imgSrc.includes('front')) r8Failures++;
  }
  record('R8', 'Repeat Stop/Resume 20 Times Right', r8Failures === 0, `20 Cycles, Failures=${r8Failures}`);

  // --- R9: Scroll near the bottom boundary ---
  const maxScroll = await cdp.eval(`document.documentElement.scrollHeight - window.innerHeight;`);
  await scrollToY(maxScroll - 60);
  await new Promise(r => setTimeout(r, 200));
  await scrollSteps(40, 3, 25);
  const r9Snap = await getSnapshot();
  await new Promise(r => setTimeout(r, 300));
  const r9Stopped = await getSnapshot();
  const r9Pass = r9Snap.avatarState === 'WALKING_RIGHT' && r9Stopped.avatarState === 'IDLE_FRONT';
  record('R9', 'Scroll Near Bottom Boundary', r9Pass, `BoundarySnap=${r9Snap.avatarState}, FinalRestState=${r9Stopped.avatarState}`);

  // --- R10: Resume after browser inactivity ---
  await scrollToY(500);
  await new Promise(r => setTimeout(r, 3000));
  await scrollSteps(150, 4, 25);
  const r10Snap = await getSnapshot();
  const r10Pass = r10Snap.avatarState === 'WALKING_RIGHT' && !r10Snap.imgSrc.includes('front');
  record('R10', 'Resume After Browser Inactivity Right', r10Pass, `ResumedState=${r10Snap.avatarState}`);

  // ==========================================
  // LEFT-SIDE WALKING TESTS (L1 - L10)
  // ==========================================
  console.log('\n--- Beginning Left-Side Walking Tests (L1 - L10) ---');
  await scrollToY(maxScroll);
  await new Promise(r => setTimeout(r, 350));

  // --- L1: Continuous upward scrolling ---
  let l1Violations = 0;
  for (let i = 0; i < 10; i++) {
    await scrollSteps(-40, 3, 20);
    const s = await getSnapshot();
    if (s.avatarState !== 'WALKING_LEFT' || s.imgSrc.includes('front') || s.imgSrc.includes('right')) {
      l1Violations++;
    }
  }
  record('L1', 'Continuous Upward Scrolling', l1Violations === 0, `Steps=10, Violations=${l1Violations}`);

  // --- L2: Slow upward scrolling ---
  let l2Violations = 0;
  for (let i = 0; i < 8; i++) {
    await scrollSteps(-15, 2, 60);
    const s = await getSnapshot();
    if (s.avatarState !== 'WALKING_LEFT' || s.imgSrc.includes('front')) {
      l2Violations++;
    }
  }
  record('L2', 'Slow Upward Scrolling', l2Violations === 0, `SlowSteps=8, Violations=${l2Violations}`);

  // --- L3: Fast upward scrolling ---
  let l3Violations = 0;
  for (let i = 0; i < 3; i++) {
    await scrollSteps(-150, 4, 15);
    const s = await getSnapshot();
    if (s.avatarState !== 'WALKING_LEFT' || s.imgSrc.includes('front')) {
      l3Violations++;
    }
  }
  record('L3', 'Fast Upward Scrolling', l3Violations === 0, `FastJumps=3, Violations=${l3Violations}`);

  // --- L4: Stop for 2 seconds, resume ---
  await new Promise(r => setTimeout(r, 2200));
  const l4Idle = await getSnapshot();
  await scrollSteps(-120, 4, 25);
  const l4Resumed = await getSnapshot();
  const l4Pass = l4Idle.avatarState === 'IDLE_FRONT' && l4Idle.imgSrc.includes('front') &&
                 l4Resumed.avatarState === 'WALKING_LEFT' && !l4Resumed.imgSrc.includes('front');
  record('L4', 'Stop 2s and Resume Left', l4Pass, `IdleState=${l4Idle.avatarState}, ResumedState=${l4Resumed.avatarState}`);

  // --- L5: Stop for 30 seconds, resume ---
  console.log('   Waiting 30 seconds for Test L5 long inactivity...');
  await new Promise(r => setTimeout(r, 30000));
  const l5Idle = await getSnapshot();
  await scrollSteps(-150, 5, 25);
  const l5Resumed = await getSnapshot();
  const l5Pass = l5Idle.avatarState === 'IDLE_FRONT' && l5Idle.imgSrc.includes('front') &&
                 l5Resumed.avatarState === 'WALKING_LEFT' && !l5Resumed.imgSrc.includes('front');
  record('L5', 'Stop 30s and Resume Left', l5Pass, `Idle30sState=${l5Idle.avatarState}, ResumedState=${l5Resumed.avatarState}`);

  // --- L6: Stop for 120 seconds (2 minutes), resume ---
  console.log('   Waiting 120 seconds (2 minutes) for Test L6 extended inactivity...');
  await new Promise(r => setTimeout(r, 120000));
  const l6Idle = await getSnapshot();
  await scrollSteps(-150, 5, 25);
  const l6Resumed = await getSnapshot();
  const l6Pass = l6Idle.avatarState === 'IDLE_FRONT' && l6Idle.imgSrc.includes('front') &&
                 l6Resumed.avatarState === 'WALKING_LEFT' && !l6Resumed.imgSrc.includes('front');
  record('L6', 'Stop 2 Minutes and Resume Left', l6Pass, `Idle2mState=${l6Idle.avatarState}, ResumedState=${l6Resumed.avatarState}`);

  // --- L7: Switch tabs and return ---
  await simulateTabSwitch(4000);
  await scrollSteps(-150, 5, 25);
  const l7Resumed = await getSnapshot();
  const l7Pass = l7Resumed.avatarState === 'WALKING_LEFT' && !l7Resumed.imgSrc.includes('front');
  record('L7', 'Switch Tabs and Return Left', l7Pass, `ResumedState=${l7Resumed.avatarState}, IsLeftSrc=${!l7Resumed.imgSrc.includes('front')}`);

  // --- L8: Repeat stop/resume 20 times ---
  let l8Failures = 0;
  for (let c = 0; c < 20; c++) {
    await scrollSteps(-30, 2, 20);
    const walking = await getSnapshot();
    if (walking.avatarState !== 'WALKING_LEFT' || walking.imgSrc.includes('front')) l8Failures++;
    await new Promise(r => setTimeout(r, 260));
    const stopped = await getSnapshot();
    if (stopped.avatarState !== 'IDLE_FRONT' || !stopped.imgSrc.includes('front')) l8Failures++;
  }
  record('L8', 'Repeat Stop/Resume 20 Times Left', l8Failures === 0, `20 Cycles, Failures=${l8Failures}`);

  // --- L9: Scroll near the top boundary ---
  await scrollToY(60);
  await new Promise(r => setTimeout(r, 200));
  await scrollSteps(-40, 3, 25);
  const l9Snap = await getSnapshot();
  await new Promise(r => setTimeout(r, 300));
  const l9Stopped = await getSnapshot();
  const l9Pass = l9Snap.avatarState === 'WALKING_LEFT' && l9Stopped.avatarState === 'IDLE_FRONT';
  record('L9', 'Scroll Near Top Boundary', l9Pass, `TopBoundarySnap=${l9Snap.avatarState}, FinalRestState=${l9Stopped.avatarState}`);

  // --- L10: Resume after browser inactivity ---
  await scrollToY(2000);
  await new Promise(r => setTimeout(r, 3000));
  await scrollSteps(-150, 4, 25);
  const l10Snap = await getSnapshot();
  const l10Pass = l10Snap.avatarState === 'WALKING_LEFT' && !l10Snap.imgSrc.includes('front');
  record('L10', 'Resume After Browser Inactivity Left', l10Pass, `ResumedState=${l10Snap.avatarState}`);

  // ==========================================
  // TRANSITIONS AND REVERSALS
  // ==========================================
  console.log('\n--- State Transition Matrix Tests ---');
  // T1: IDLE_FRONT -> WALKING_RIGHT
  await new Promise(r => setTimeout(r, 300));
  await scrollSteps(100, 3, 30);
  const t1 = await getSnapshot();
  record('T1', 'IDLE_FRONT -> WALKING_RIGHT', t1.avatarState === 'WALKING_RIGHT', `State=${t1.avatarState}`);

  // T2: WALKING_RIGHT -> IDLE_FRONT
  await new Promise(r => setTimeout(r, 300));
  const t2 = await getSnapshot();
  record('T2', 'WALKING_RIGHT -> IDLE_FRONT', t2.avatarState === 'IDLE_FRONT', `State=${t2.avatarState}`);

  // T3: IDLE_FRONT -> WALKING_LEFT
  await scrollSteps(-100, 3, 30);
  const t3 = await getSnapshot();
  record('T3', 'IDLE_FRONT -> WALKING_LEFT', t3.avatarState === 'WALKING_LEFT', `State=${t3.avatarState}`);

  // T4: WALKING_LEFT -> IDLE_FRONT
  await new Promise(r => setTimeout(r, 300));
  const t4 = await getSnapshot();
  record('T4', 'WALKING_LEFT -> IDLE_FRONT', t4.avatarState === 'IDLE_FRONT', `State=${t4.avatarState}`);

  // T5: WALKING_RIGHT -> WALKING_LEFT (Instant reversal)
  await scrollSteps(150, 4, 25);
  await scrollSteps(-150, 4, 25);
  const t5 = await getSnapshot();
  record('T5', 'WALKING_RIGHT -> WALKING_LEFT (Instant Reversal)', t5.avatarState === 'WALKING_LEFT', `State=${t5.avatarState}`);

  // T6: WALKING_LEFT -> WALKING_RIGHT (Instant reversal)
  await scrollSteps(150, 4, 25);
  const t6 = await getSnapshot();
  record('T6', 'WALKING_LEFT -> WALKING_RIGHT (Instant Reversal)', t6.avatarState === 'WALKING_RIGHT', `State=${t6.avatarState}`);

  // Console Health
  record('HEALTH', 'Console Health', errors.length === 0, `Errors=${errors.length}`);

  // Summary
  const passedCount = results.filter(r => r.pass).length;
  console.log('\n==========================================');
  console.log(`Summary: ${passedCount} / ${results.length} PASSED`);
  console.log('==========================================');

  chrome.kill();
  server.close();
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true });
  } catch (e) {}

  if (passedCount !== results.length) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Test run error:', err);
  process.exit(1);
});
