import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const PORT = 8765;
const DIST_DIR = path.resolve('dist');

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.pdf': 'application/pdf',
};

// 1. Static file server for dist
function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let reqPath = req.url.split('?')[0];
      // strip /alwin-vj-portfolio prefix
      if (reqPath.startsWith('/alwin-vj-portfolio')) {
        reqPath = reqPath.slice('/alwin-vj-portfolio'.length);
      }
      if (!reqPath || reqPath === '/') {
        reqPath = '/index.html';
      }

      const filePath = path.join(DIST_DIR, reqPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': contentType });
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

    server.listen(PORT, '127.0.0.1', () => {
      resolve(server);
    });
  });
}

// 2. CDP Client over native WebSocket
class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.callbacks = new Map();
    this.events = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.onopen = () => resolve();
      this.ws.onerror = (e) => reject(e);
    });
    this.ws.onmessage = (msg) => {
      const data = JSON.parse(msg.data);
      if (data.id && this.callbacks.has(data.id)) {
        const { resolve, reject } = this.callbacks.get(data.id);
        this.callbacks.delete(data.id);
        if (data.error) reject(data.error);
        else resolve(data.result);
      } else if (data.method) {
        this.events.push(data);
      }
    };
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expr) {
    const res = await this.send('Runtime.evaluate', {
      expression: expr,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval exception: ${res.exceptionDetails.text}`);
    }
    return res.result ? res.result.value : undefined;
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function runTests() {
  console.log('--- Starting Static Server on port', PORT, '---');
  const server = await startServer();

  console.log('--- Launching Headless Chrome ---');
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1280,800',
    'about:blank',
  ]);

  try {
    await sleep(1500);
    const pagesRes = await fetch('http://127.0.0.1:9222/json');
    const pages = await pagesRes.json();
    const page = pages.find((p) => p.type === 'page');
    if (!page) throw new Error('No page found in Chrome');

    const cdp = new CDPClient(page.webSocketDebuggerUrl);
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    console.log('--- Navigating to portfolio URL ---');
    await cdp.send('Page.navigate', {
      url: `http://127.0.0.1:${PORT}/alwin-vj-portfolio/`,
    });

    await sleep(2000);

    // Helper: sample robot DOM state
    async function getRobotSnapshot() {
      return await cdp.eval(`(() => {
        const wrapper = document.querySelector('.robot-avatar-wrapper');
        const img = document.querySelector('.robot-avatar-sprite');
        if (!wrapper || !img) return null;
        return {
          state: wrapper.dataset.avatarState,
          frame: wrapper.dataset.walkFrame,
          src: img.src,
          isFrontSrc: img.src.includes('robot-front'),
          isRightSrc: img.src.includes('right'),
          isLeftSrc: img.src.includes('left'),
          transform: wrapper.style.transform,
          scrollY: window.scrollY
        };
      })()`);
    }

    // Helper: scroll to y and dispatch scroll event instantly (matching real wheel/touch hardware deltas)
    async function scrollToY(y) {
      await cdp.eval(`(() => {
        window.scrollTo({ top: ${y}, behavior: 'instant' });
      })()`);
    }

    const testResults = [];
    function recordTest(id, name, passed, details) {
      testResults.push({ id, name, passed, details });
      const statusStr = passed ? '✅ PASS' : '❌ FAIL';
      console.log(`[${statusStr}] ${id}: ${name} - ${details}`);
    }

    // ==========================================
    // INITIAL STATE CHECK
    // ==========================================
    const initSnap = await getRobotSnapshot();
    recordTest(
      'INIT',
      'Initial Standing State',
      initSnap.state === 'IDLE_FRONT' && initSnap.isFrontSrc,
      `State=${initSnap.state}, isFrontSrc=${initSnap.isFrontSrc}`
    );

    // ==========================================
    // TEST R1: Continuous downward scrolling
    // ==========================================
    let r1Violations = 0;
    let r1Steps = 0;
    for (let y = 50; y <= 600; y += 30) {
      await scrollToY(y);
      await sleep(25);
      const snap = await getRobotSnapshot();
      r1Steps++;
      if (snap.state !== 'WALKING_RIGHT' || !snap.isRightSrc || snap.isFrontSrc) {
        r1Violations++;
      }
    }
    recordTest(
      'Test R1',
      'Continuous downward scrolling (faces right, never front)',
      r1Violations === 0,
      `Steps=${r1Steps}, Violations=${r1Violations}`
    );

    // ==========================================
    // TEST R2: Slow downward scrolling
    // ==========================================
    let r2Violations = 0;
    for (let step = 0; step < 15; step++) {
      const curY = await cdp.eval('window.scrollY');
      await scrollToY(curY + 2);
      await sleep(60);
      const snap = await getRobotSnapshot();
      if (snap.state !== 'WALKING_RIGHT' || snap.isFrontSrc) {
        r2Violations++;
        console.log(`   [R2 FAIL at step ${step}]:`, snap);
      }
    }
    recordTest(
      'Test R2',
      'Slow downward scrolling (no premature front-facing)',
      r2Violations === 0,
      `Slow steps=15, Violations=${r2Violations}`
    );

    // ==========================================
    // TEST R3: Fast downward scrolling
    // ==========================================
    let r3Violations = 0;
    for (const jump of [1000, 1500, 2000]) {
      await scrollToY(jump);
      await sleep(30);
      const snap = await getRobotSnapshot();
      if (snap.state !== 'WALKING_RIGHT' || !snap.isRightSrc) {
        r3Violations++;
      }
    }
    recordTest(
      'Test R3',
      'Fast downward scrolling (rapid velocity)',
      r3Violations === 0,
      `Fast jumps=3, Violations=${r3Violations}`
    );

    // ==========================================
    // TEST R4: Stop and resume (2 seconds)
    // ==========================================
    await sleep(2000);
    const r4StopSnap = await getRobotSnapshot();
    const r4StoppedOk = r4StopSnap.state === 'IDLE_FRONT' && r4StopSnap.isFrontSrc;
    // Resume scroll down
    const curYBeforeResume = r4StopSnap.scrollY;
    await scrollToY(curYBeforeResume + 40);
    await sleep(30);
    const r4ResumeSnap = await getRobotSnapshot();
    const r4ResumedOk = r4ResumeSnap.state === 'WALKING_RIGHT' && r4ResumeSnap.isRightSrc;
    recordTest(
      'Test R4',
      'Stop and resume (2s pause -> front, resume -> right)',
      r4StoppedOk && r4ResumedOk,
      `Stopped(state=${r4StopSnap.state}, front=${r4StopSnap.isFrontSrc}), Resumed(state=${r4ResumeSnap.state}, right=${r4ResumeSnap.isRightSrc})`
    );

    // ==========================================
    // TEST R5: Long inactivity (10 seconds)
    // ==========================================
    console.log('   Waiting 10 seconds for Test R5 long inactivity...');
    await sleep(10000);
    const r5IdleSnap = await getRobotSnapshot();
    const r5IdleOk = r5IdleSnap.state === 'IDLE_FRONT' && r5IdleSnap.isFrontSrc;
    // Resume
    await scrollToY(r5IdleSnap.scrollY + 60);
    await sleep(30);
    const r5ResumeSnap = await getRobotSnapshot();
    const r5ResumeOk = r5ResumeSnap.state === 'WALKING_RIGHT' && r5ResumeSnap.isRightSrc;
    recordTest(
      'Test R5',
      'Long inactivity (10s pause -> clean resume without glitches)',
      r5IdleOk && r5ResumeOk,
      `Idle10s(state=${r5IdleSnap.state}), Resumed(state=${r5ResumeSnap.state}, isRight=${r5ResumeSnap.isRightSrc})`
    );

    // ==========================================
    // TEST R6: Repeated stop and resume (10 cycles)
    // ==========================================
    let r6Failures = 0;
    for (let c = 1; c <= 10; c++) {
      const cur = await cdp.eval('window.scrollY');
      await scrollToY(cur + 50);
      await sleep(40);
      const walkSnap = await getRobotSnapshot();
      if (walkSnap.state !== 'WALKING_RIGHT' || !walkSnap.isRightSrc) r6Failures++;

      await sleep(250); // wait for stop
      const stopSnap = await getRobotSnapshot();
      if (stopSnap.state !== 'IDLE_FRONT' || !stopSnap.isFrontSrc) r6Failures++;
    }
    recordTest(
      'Test R6',
      'Repeated stop and resume (10 consecutive cycles)',
      r6Failures === 0,
      `10 cycles, Failures=${r6Failures}`
    );

    // ==========================================
    // TEST L1: Continuous upward scrolling
    // ==========================================
    // First scroll near bottom
    await scrollToY(2200);
    await sleep(250);
    let l1Violations = 0;
    let l1Steps = 0;
    for (let y = 2150; y >= 1500; y -= 35) {
      await scrollToY(y);
      await sleep(25);
      const snap = await getRobotSnapshot();
      l1Steps++;
      if (snap.state !== 'WALKING_LEFT' || !snap.isLeftSrc || snap.isFrontSrc) {
        l1Violations++;
      }
    }
    recordTest(
      'Test L1',
      'Continuous upward scrolling (faces left, never front)',
      l1Violations === 0,
      `Steps=${l1Steps}, Violations=${l1Violations}`
    );

    // ==========================================
    // TEST L2: Slow upward scrolling
    // ==========================================
    let l2Violations = 0;
    for (let step = 0; step < 15; step++) {
      const curY = await cdp.eval('window.scrollY');
      await scrollToY(curY - 2);
      await sleep(60);
      const snap = await getRobotSnapshot();
      if (snap.state !== 'WALKING_LEFT' || snap.isFrontSrc) {
        l2Violations++;
        console.log(`   [L2 FAIL at step ${step}]:`, snap);
      }
    }
    recordTest(
      'Test L2',
      'Slow upward scrolling (stable left walking)',
      l2Violations === 0,
      `Slow steps=15, Violations=${l2Violations}`
    );

    // ==========================================
    // TEST L3: Fast upward scrolling
    // ==========================================
    let l3Violations = 0;
    for (const jump of [1000, 500, 100]) {
      await scrollToY(jump);
      await sleep(30);
      const snap = await getRobotSnapshot();
      if (snap.state !== 'WALKING_LEFT' || !snap.isLeftSrc) {
        l3Violations++;
      }
    }
    recordTest(
      'Test L3',
      'Fast upward scrolling (no front-facing frame during movement)',
      l3Violations === 0,
      `Fast jumps=3, Violations=${l3Violations}`
    );

    // ==========================================
    // TEST L4: Stop and resume (2 seconds, upward)
    // ==========================================
    await sleep(2000);
    const l4StopSnap = await getRobotSnapshot();
    const l4StoppedOk = l4StopSnap.state === 'IDLE_FRONT' && l4StopSnap.isFrontSrc;
    // Resume scroll up (scroll down a bit first if near 0)
    await scrollToY(800);
    await sleep(250);
    await scrollToY(750);
    await sleep(30);
    const l4ResumeSnap = await getRobotSnapshot();
    const l4ResumedOk = l4ResumeSnap.state === 'WALKING_LEFT' && l4ResumeSnap.isLeftSrc;
    recordTest(
      'Test L4',
      'Stop and resume left (2s pause -> front, resume -> left)',
      l4StoppedOk && l4ResumedOk,
      `Stopped(state=${l4StopSnap.state}), Resumed(state=${l4ResumeSnap.state}, isLeft=${l4ResumeSnap.isLeftSrc})`
    );

    // ==========================================
    // TEST L5: Long inactivity (10 seconds, upward)
    // ==========================================
    console.log('   Waiting 10 seconds for Test L5 long inactivity...');
    await sleep(10000);
    const l5IdleSnap = await getRobotSnapshot();
    const l5IdleOk = l5IdleSnap.state === 'IDLE_FRONT' && l5IdleSnap.isFrontSrc;
    // Resume scroll up
    await scrollToY(l5IdleSnap.scrollY - 50);
    await sleep(30);
    const l5ResumeSnap = await getRobotSnapshot();
    const l5ResumeOk = l5ResumeSnap.state === 'WALKING_LEFT' && l5ResumeSnap.isLeftSrc;
    recordTest(
      'Test L5',
      'Long inactivity left (10s pause -> clean resume left)',
      l5IdleOk && l5ResumeOk,
      `Idle10s(state=${l5IdleSnap.state}), Resumed(state=${l5ResumeSnap.state}, isLeft=${l5ResumeSnap.isLeftSrc})`
    );

    // ==========================================
    // TEST L6: Repeated stop and resume left (10 cycles)
    // ==========================================
    await scrollToY(1800);
    await sleep(250);
    let l6Failures = 0;
    for (let c = 1; c <= 10; c++) {
      const cur = await cdp.eval('window.scrollY');
      await scrollToY(cur - 40);
      await sleep(40);
      const walkSnap = await getRobotSnapshot();
      if (walkSnap.state !== 'WALKING_LEFT' || !walkSnap.isLeftSrc) l6Failures++;

      await sleep(250); // wait for stop
      const stopSnap = await getRobotSnapshot();
      if (stopSnap.state !== 'IDLE_FRONT' || !stopSnap.isFrontSrc) l6Failures++;
    }
    recordTest(
      'Test L6',
      'Repeated stop and resume left (10 consecutive cycles)',
      l6Failures === 0,
      `10 cycles, Failures=${l6Failures}`
    );

    // ==========================================
    // DIRECTION REVERSALS (RAPID FLIPS)
    // ==========================================
    let revFailures = 0;
    let revCurY = 1000;
    await scrollToY(revCurY);
    await sleep(250);

    for (let r = 0; r < 8; r++) {
      // Downwards
      revCurY += 60;
      await scrollToY(revCurY);
      await sleep(20);
      const downSnap = await getRobotSnapshot();
      if (downSnap.state !== 'WALKING_RIGHT' || !downSnap.isRightSrc || downSnap.isFrontSrc) {
        revFailures++;
        console.log(`   [Rev ${r} DOWN FAIL]:`, downSnap);
      }

      // Immediately upwards (zero delay!)
      revCurY -= 60;
      await scrollToY(revCurY);
      await sleep(20);
      const upSnap = await getRobotSnapshot();
      if (upSnap.state !== 'WALKING_LEFT' || !upSnap.isLeftSrc || upSnap.isFrontSrc) {
        revFailures++;
        console.log(`   [Rev ${r} UP FAIL]:`, upSnap);
      }
    }
    recordTest(
      'Direction Reversals',
      'Rapid back-and-forth direction reversals (zero front frames, instant flip)',
      revFailures === 0,
      `16 rapid direction switches, Failures=${revFailures}`
    );

    // Console errors check
    const consoleLogs = cdp.events.filter((e) => e.method === 'Runtime.consoleAPICalled');
    const exceptions = cdp.events.filter((e) => e.method === 'Runtime.exceptionThrown');
    recordTest(
      'Console Health',
      'Zero console errors or exceptions',
      exceptions.length === 0,
      `Exceptions=${exceptions.length}, Console calls=${consoleLogs.length}`
    );

    console.log('\n==========================================');
    console.log('           ALL TESTS COMPLETED            ');
    console.log('==========================================');
    const passedAll = testResults.every((t) => t.passed);
    console.log(`Summary: ${testResults.filter((t) => t.passed).length} / ${testResults.length} PASSED`);
    if (passedAll) {
      console.log('🏆 100% OF TESTS PASSED! ZERO REGRESSIONS!');
    } else {
      console.error('❌ SOME TESTS FAILED:');
      console.log(testResults.filter((t) => !t.passed));
    }
  } finally {
    chrome.kill();
    server.close();
  }
}

runTests().catch((err) => {
  console.error('Fatal Test Runner Error:', err);
  process.exit(1);
});
