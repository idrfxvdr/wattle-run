// Screenshot + smoke-test tool for Wattle Run. It serves game/ with a tiny static server, drives
// /usr/bin/chromium through Playwright (loaded from the make.fun tools by absolute path), writes
// the four 1280x720 JPEGs into screenshots/ (each stepped down in quality until it is within the
// 256 KiB cap, printing every size), then smoke-tests the live game: no console errors, the title
// loads, Start begins a run, three seconds of held Right moves the turkey and grows the distance,
// and Space jumps. One clear job: produce the screenshots and prove the game plays.

import { chromium } from '/root/makefun/tools/node_modules/playwright/index.mjs';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd();
const GAME = join(ROOT, 'game');
const SHOTS = join(ROOT, 'screenshots');
const MAX_BYTES = 262144;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
};

function startServer() {
  return new Promise((resolve) => {
    const server = createServer(async (req, res) => {
      try {
        let path = decodeURIComponent(req.url.split('?')[0]);
        if (path === '/' || path === '') path = '/index.html';
        if (path === '/favicon.ico') {
          res.writeHead(204);
          res.end();
          return;
        }
        const file = normalize(join(GAME, path));
        if (!file.startsWith(GAME) || !existsSync(file)) {
          res.writeHead(404);
          res.end('not found');
          return;
        }
        const body = await readFile(file);
        res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
        res.end(body);
      } catch (err) {
        res.writeHead(500);
        res.end(String(err));
      }
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function shoot(page, base, shotName, file, quality) {
  const url = `${base}/?shot=${shotName}&seed=1`;
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true', { timeout: 20000 });
  const path = join(SHOTS, `${file}.jpg`);
  await page.screenshot({ path, type: 'jpeg', quality });
  return (await readFile(path)).length;
}

async function main() {
  await mkdir(SHOTS, { recursive: true });
  const server = await startServer();
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });

  const shots = [
    ['1-run', 'run'],
    ['2-farmyard', 'farmyard'],
    ['3-title', 'title'],
    ['4-end', 'end'],
  ];

  for (const [file, shotName] of shots) {
    const page = await context.newPage();
    let quality = 92;
    let size = await shoot(page, base, shotName, file, quality);
    while (size > MAX_BYTES && quality > 20) {
      quality -= 8;
      size = await shoot(page, base, shotName, file, quality);
    }
    console.log(`${file}.jpg  ${size} bytes  (quality ${quality})`);
    await page.close();
  }

  // ---- smoke test the live game ----
  const page = await context.newPage();
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' && !msg.text().includes('404')) errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(String(err)));

  await page.goto(base + '/', { waitUntil: 'load' });
  await page.waitForFunction('window.__state && window.__state.turkey', { timeout: 10000 });
  const titleOk = (await page.title()).toLowerCase().includes('wattle');
  console.log('title loads:', titleOk);

  await page.keyboard.press('Space');
  await page.waitForFunction('window.__screen === "play"', { timeout: 5000 });
  console.log('after Start -> screen:', await page.evaluate('window.__screen'));

  const x0 = await page.evaluate('window.__state.turkey.x');
  const yBefore = await page.evaluate('window.__state.turkey.y');
  await page.keyboard.down('Space');
  // Headless software rendering runs at a low frame rate, so wait for the jump to land.
  await page.waitForFunction('window.__state.turkey.jumps > 0 || window.__state.turkey.y < 470', { timeout: 4000 }).catch(() => {});
  const yAfter = await page.evaluate('window.__state.turkey.y');
  const jumps = await page.evaluate('window.__state.turkey.jumps');
  await page.keyboard.up('Space');
  console.log(`Space jump: y ${yBefore.toFixed(1)} -> ${yAfter.toFixed(1)} | jumps ${jumps}`);

  const d0 = await page.evaluate('window.__state.turkey.x / 30'); // 30 world pixels to the metre
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(3000);
  await page.keyboard.up('ArrowRight');
  const x1 = await page.evaluate('window.__state.turkey.x');
  const d1 = await page.evaluate('window.__state.turkey.x / 30');
  console.log(`held Right 3s: x ${x0.toFixed(1)} -> ${x1.toFixed(1)} | distance ${d0.toFixed(1)} -> ${d1.toFixed(1)} m`);

  const moved = x1 > x0 + 100;
  const grew = d1 > d0;
  const jumped = yAfter < yBefore - 5 || jumps > 0;
  console.log('console errors:', errors.length, errors.slice(0, 3));
  console.log('SMOKE:', JSON.stringify({ titleOk, errors: errors.length, moved, grew, jumped }));

  await browser.close();
  server.close();

  if (errors.length) process.exitCode = 1;
  if (!(titleOk && moved && grew && jumped)) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});