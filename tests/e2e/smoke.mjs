import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const CDP_PORT = Number(process.env.CDP_PORT || 9225);

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('No Chrome/Chromium binary found. Set CHROME_PATH to run browser smoke tests.');
}

function assert(condition, message) {
  if (!condition) throw new Error(`Smoke assertion failed: ${message}`);
}

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (err) {
            reject(err);
          }
        });
      })
      .on('error', reject);
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = new URL(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
    this.buffer = Buffer.alloc(0);
  }
  connect() {
    return new Promise((resolve, reject) => {
      const key = crypto.randomBytes(16).toString('base64');
      this.socket = net.connect(Number(this.wsUrl.port), this.wsUrl.hostname, () => {
        this.socket.write(
          [
            `GET ${this.wsUrl.pathname}${this.wsUrl.search} HTTP/1.1`,
            `Host: ${this.wsUrl.host}`,
            'Upgrade: websocket',
            'Connection: Upgrade',
            `Sec-WebSocket-Key: ${key}`,
            'Sec-WebSocket-Version: 13',
            '',
            '',
          ].join('\r\n'),
        );
      });
      let upgraded = false;
      this.socket.on('data', (chunk) => {
        this.buffer = Buffer.concat([this.buffer, chunk]);
        if (!upgraded) {
          const idx = this.buffer.indexOf('\r\n\r\n');
          if (idx === -1) return;
          upgraded = true;
          this.buffer = this.buffer.subarray(idx + 4);
          resolve();
        }
        this.parseFrames();
      });
      this.socket.on('error', reject);
    });
  }
  parseFrames() {
    while (this.buffer.length >= 2) {
      const b0 = this.buffer[0];
      const b1 = this.buffer[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f;
      let offset = 2;
      if (len === 126) {
        if (this.buffer.length < 4) return;
        len = this.buffer.readUInt16BE(2);
        offset = 4;
      } else if (len === 127) {
        if (this.buffer.length < 10) return;
        len = Number(this.buffer.readBigUInt64BE(2));
        offset = 10;
      }
      if (masked) offset += 4;
      if (this.buffer.length < offset + len) return;
      const payload = this.buffer.subarray(offset, offset + len);
      this.buffer = this.buffer.subarray(offset + len);
      if (opcode === 0x8) {
        this.socket.end();
        return;
      }
      if (opcode === 0x1) {
        const msg = JSON.parse(payload.toString('utf8'));
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve, reject } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) reject(new Error(JSON.stringify(msg.error)));
          else resolve(msg.result);
        } else if (msg.method) {
          this.events.push(msg);
        }
      }
    }
  }
  send(method, params = {}) {
    const id = this.nextId++;
    const data = Buffer.from(JSON.stringify({ id, method, params }), 'utf8');
    const mask = crypto.randomBytes(4);
    let header;
    if (data.length < 126) {
      header = Buffer.alloc(6);
      header[0] = 0x81;
      header[1] = 0x80 | data.length;
      mask.copy(header, 2);
    } else if (data.length < 65536) {
      header = Buffer.alloc(8);
      header[0] = 0x81;
      header[1] = 0x80 | 126;
      header.writeUInt16BE(data.length, 2);
      mask.copy(header, 4);
    } else {
      header = Buffer.alloc(14);
      header[0] = 0x81;
      header[1] = 0x80 | 127;
      header.writeBigUInt64BE(BigInt(data.length), 2);
      mask.copy(header, 10);
    }
    const masked = Buffer.alloc(data.length);
    for (let i = 0; i < data.length; i++) masked[i] = data[i] ^ mask[i % 4];
    this.socket.write(Buffer.concat([header, masked]));
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
    });
  }
  close() {
    this.socket?.end();
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForCondition(client, expression, timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const res = await client.send('Runtime.evaluate', { returnByValue: true, expression });
    if (res.result?.value) return res.result.value;
    await sleep(150);
  }
  throw new Error(`Timed out waiting for: ${expression}`);
}

async function main() {
  const chromePath = findChrome();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-smoke-'));
  const chrome = spawn(
    chromePath,
    [
      '--headless=new',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${userDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  let client;
  try {
    let targets = [];
    for (let i = 0; i < 30; i++) {
      try {
        targets = await httpGetJson(`http://127.0.0.1:${CDP_PORT}/json/list`);
        if (targets.length > 0) break;
      } catch {}
      await sleep(250);
    }
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    assert(pageTarget, 'No CDP page target found');

    client = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await client.connect();
    await client.send('Page.enable');
    await client.send('Runtime.enable');
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    await client.send('Page.navigate', { url: BASE_URL });
    const heroReady = await waitForCondition(
      client,
      `Boolean(document.querySelector('h1')) && Boolean(document.querySelector('a[href="/resume.pdf"]'))`,
    );
    assert(heroReady, 'Hero heading or resume link missing');

    // Navigate to #projects via Navbar
    const clickedProjects = await client.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const link = document.querySelector('header a[href="#projects"]');
        link?.click();
        return Boolean(link);
      })()`,
    });
    assert(clickedProjects.result.value, 'Projects nav link not found');

    const projectsLoaded = await waitForCondition(
      client,
      `Boolean(document.querySelector('#projects article button'))`,
    );
    assert(projectsLoaded, 'ProjectsSection did not mount project cards');

    // Open project modal and close with Escape
    await client.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `document.querySelector('#projects article button')?.click()`,
    });
    const modalOpened = await waitForCondition(
      client,
      `Boolean(document.querySelector('[role="dialog"]'))`,
    );
    assert(modalOpened, 'ProjectModal did not open');

    await client.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key: 'Escape',
      code: 'Escape',
      windowsVirtualKeyCode: 27,
    });
    const modalClosed = await waitForCondition(
      client,
      `!document.querySelector('[role="dialog"]')`,
    );
    assert(modalClosed, 'ProjectModal did not close on Escape');

    // Open CommandPalette with Ctrl+K and close with Escape
    await client.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key: 'k',
      code: 'KeyK',
      modifiers: 2,
      windowsVirtualKeyCode: 75,
    });
    const paletteOpened = await waitForCondition(
      client,
      `Boolean(document.querySelector('[role="dialog"] [role="combobox"]'))`,
    );
    assert(paletteOpened, 'CommandPalette did not open with Ctrl+K');

    await client.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key: 'Escape',
      code: 'Escape',
      windowsVirtualKeyCode: 27,
    });
    const paletteClosed = await waitForCondition(
      client,
      `!document.querySelector('[role="dialog"]')`,
    );
    assert(paletteClosed, 'CommandPalette did not close on Escape');

    // Open a project modal via CommandPalette search + Enter
    await client.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `document.querySelector('header button[aria-label*="Open command palette"]')?.click()`,
    });
    await waitForCondition(
      client,
      `document.activeElement === document.querySelector('[role="dialog"] [role="combobox"]')`,
    );
    await client.send('Input.insertText', { text: 'CravesDT' });
    await sleep(150);
    await client.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key: 'Enter',
      code: 'Enter',
      windowsVirtualKeyCode: 13,
    });
    const paletteProjectModal = await waitForCondition(
      client,
      `Boolean(document.querySelector('[role="dialog"] h2') && document.querySelector('[role="dialog"] h2').textContent.includes('CravesDT'))`,
    );
    assert(paletteProjectModal, 'CommandPalette did not open CravesDT ProjectModal');
    await client.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key: 'Escape',
      code: 'Escape',
      windowsVirtualKeyCode: 27,
    });
    await waitForCondition(client, `!document.querySelector('[role="dialog"]')`);

    // Check mobile viewport trigger & horizontal overflow
    for (const vp of [
      { width: 768, height: 1024, mobile: false },
      { width: 430, height: 932, mobile: true },
      { width: 375, height: 812, mobile: true },
      { width: 320, height: 568, mobile: true },
    ]) {
      await client.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.mobile,
      });
      await sleep(150);
      const overflow = await client.send('Runtime.evaluate', {
        returnByValue: true,
        expression: `document.documentElement.scrollWidth > window.innerWidth`,
      });
      assert(!overflow.result.value, `Horizontal overflow at ${vp.width}x${vp.height}`);
    }

    // Open & close CommandPalette on mobile 375x812 via header search button
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await client.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });
    await sleep(150);
    await client.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const buttons = Array.from(document.querySelectorAll('header button[aria-label*="Open command palette"]'));
        const visible = buttons.find((b) => b.offsetParent !== null);
        visible?.click();
        return Boolean(visible);
      })()`,
    });
    const mobilePaletteOpened = await waitForCondition(
      client,
      `Boolean(document.querySelector('[role="dialog"] [role="combobox"]'))`,
    );
    assert(mobilePaletteOpened, 'Mobile CommandPalette trigger did not open palette');
    const reducedAnim = await client.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `getComputedStyle(document.querySelector('.cmd-palette-enter')).animationName`,
    });
    assert(
      reducedAnim.result.value === 'none',
      `Expected reduced-motion animationName=none, got ${reducedAnim.result.value}`,
    );
    await client.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `document.querySelector('[role="dialog"] button[aria-label="Close command palette"]')?.click()`,
    });
    await waitForCondition(client, `!document.querySelector('[role="dialog"]')`);

    // Verify contact and resume links exist
    const contactOk = await client.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `Boolean(document.querySelector('#contact a[href^="mailto:"]')) && Boolean(document.querySelector('#contact a[href="/resume.pdf"]'))`,
    });
    assert(contactOk.result.value, 'Contact email or resume link missing');

    // Toggle light theme, verify persistence across reload, and check overflow in light mode
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await sleep(150);
    const switchedLight = await client.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('header button[aria-label="Switch to light theme"]'));
        const visible = btns.find((b) => b.offsetParent !== null);
        visible?.click();
        return document.documentElement.classList.contains('light') && localStorage.getItem('portfolio-theme') === 'light';
      })()`,
    });
    assert(switchedLight.result.value, 'Theme toggle did not switch to light theme and persist');

    await client.send('Page.reload');
    const persistedLight = await waitForCondition(
      client,
      `document.documentElement.classList.contains('light') && Boolean(document.querySelector('header button[aria-label="Switch to dark theme"]'))`,
    );
    assert(persistedLight, 'Light theme did not persist across reload');

    // Give React hydration a moment after reload, then restore dark theme
    await sleep(300);
    const restoredDark = await client.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('header button[aria-label="Switch to dark theme"]'));
        const visible = btns.find((b) => b.offsetParent !== null);
        visible?.click();
        return document.documentElement.classList.contains('dark') && localStorage.getItem('portfolio-theme') === 'dark';
      })()`,
    });
    assert(restoredDark.result.value, 'Theme toggle did not restore dark theme');

    const consoleErrors = client.events.filter(
      (e) =>
        e.method === 'Runtime.exceptionThrown' ||
        (e.method === 'Runtime.consoleAPICalled' && e.params?.type === 'error'),
    );
    assert(consoleErrors.length === 0, `Console errors detected: ${JSON.stringify(consoleErrors)}`);

    console.log('SMOKE_TEST_PASSED');
  } finally {
    client?.close();
    chrome.kill('SIGKILL');
    await sleep(300);
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
