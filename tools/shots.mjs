// Headless Chrome over the DevTools protocol. No dependencies.
//   node tools/shots.mjs compare   -> section-by-section size check, new build vs the Nov 30 page
//   node tools/shots.mjs shots     -> screenshots into design-drafts/mega-menu/
//   node tools/shots.mjs work <slug> -> client work screenshots from the dev server into design-drafts/work-portfolio/
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const NEW = 'http://localhost:4321', OLD = 'http://localhost:4174', DEV = 'http://localhost:4322';
const OUT = 'design-drafts/mega-menu';
const PORT = 9333, profile = join(tmpdir(), 'cc-shots-profile');
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--remote-allow-origins=*', '--hide-scrollbars', '--no-first-run', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 50; i++) { try { await fetch(`http://127.0.0.1:${PORT}/json/version`); break; } catch { await sleep(200); } }

async function page(url, width, height) {
  const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('devtools socket refused')); });
  let id = 0; const wait = new Map(); const events = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { wait.get(d.id)(d.result ?? d); wait.delete(d.id); } else if (d.method) events.push(d.method); };
  const send = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });   // stills, nothing mid-animation
  await send('Page.navigate', { url });
  for (let i = 0; i < 100 && !events.includes('Page.loadEventFired'); i++) await sleep(100);
  await sleep(500);
  const run = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value;
  const settle = () => run(`(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0);await Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,1500)})));await document.fonts.ready;await new Promise(r=>setTimeout(r,250))})()`);
  const shot = async (file, full) => {
    let clip;
    if (full) { const m = await send('Page.getLayoutMetrics'); clip = { x: 0, y: 0, width, height: Math.ceil(m.cssContentSize.height), scale: 1 }; }
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!full, ...(clip ? { clip } : {}) });
    writeFileSync(file, Buffer.from(r.data, 'base64'));
  };
  const close = async () => { ws.close(); await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`); };
  return { run, settle, shot, close };
}

const MEASURE = `(()=>{const out={};const add=(k,e)=>{if(e)out[k]=Math.round(e.getBoundingClientRect().height)};
  add('hero',document.querySelector('.hero'));
  document.querySelectorAll('body > section, main > section').forEach(s=>add(s.id||s.getAttribute('aria-labelledby'),s));
  add('footer',document.querySelector('footer'));
  out.overflowX=document.documentElement.scrollWidth>innerWidth;out.total=document.documentElement.scrollHeight;return out})()`;

const mode = process.argv[2];
try {
  if (mode === 'compare') {
    for (const w of [320, 375, 768, 1280, 1440]) {
      const a = await page(OLD + '/', w, 900), b = await page(NEW + '/', w, 900);
      await a.settle(); await b.settle();
      const A = await a.run(MEASURE), B = await b.run(MEASURE);
      const diff = Object.keys({ ...A, ...B }).filter((k) => A[k] !== B[k]).map((k) => `${k}: ${A[k]} -> ${B[k]}`);
      console.log(`${w}px  old total ${A.total}, new total ${B.total}, overflowX old ${A.overflowX} new ${B.overflowX}\n   ${diff.length ? diff.join('\n   ') : 'every section the same height'}`);
      await a.close(); await b.close();
    }
  }
  if (mode === 'nav') {
    for (const w of [320, 375, 768, 1280, 1440]) {
      const p = await page(NEW + '/', w, 900);
      const r = await p.run(`(()=>{const R=s=>{const e=document.querySelector(s);if(!e||getComputedStyle(e).display==='none')return null;const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.right)]};return JSON.stringify({nav:R('.nav'),brand:R('.nav__brand'),links:R('.nav__links'),cta:R('.nav__cta'),menu:R('.nav__menu'),overflowX:document.documentElement.scrollWidth>innerWidth})})()`);
      console.log(w, r); await p.close();
    }
  }
  if (mode === 'shots') {
    rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
    const one = async (url, w, h, file, { full = true, before } = {}) => {
      const p = await page(url, w, h); await p.settle(); if (before) { await p.run(before); await sleep(450); }
      await p.shot(join(OUT, file), full); await p.close(); console.log('  ' + file);
    };
    for (const w of [375, 1280]) {
      await one(OLD + '/', w, 900, `home-${w}-before.png`);
      await one(NEW + '/', w, 900, `home-${w}-after.png`);
    }
    for (const id of ['services', 'work', 'who', 'cave', 'learn'])
      await one(NEW + '/', 1280, 800, `menu-${id}-1280.png`, { full: false, before: `document.querySelector('[data-menu="${id}"]').click()` });
    await one(NEW + '/', 375, 812, 'mobile-menu-375.png', { full: false, before: `document.getElementById('menuOpen').click()` });
    await one(NEW + '/', 375, 812, 'mobile-menu-services-375.png', { full: false, before: `document.getElementById('menuOpen').click();document.querySelector('.acc__btn').click()` });
    const pages = [['service', NEW + '/services/video-podcasts/'], ['services-index', NEW + '/services/'], ['industry', NEW + '/who-we-help/longevity-centers/'], ['area', NEW + '/orlando/winter-park/'],
      ['work', NEW + '/work/'], ['the-cave', NEW + '/the-cave/'], ['episode-draft', DEV + '/the-cave/draft-episode/'], ['learn', NEW + '/learn/'], ['guide-draft', DEV + '/learn/draft-guide/'], ['faq', NEW + '/faq/'], ['glossary', NEW + '/glossary/']];
    for (const [name, url] of pages) for (const w of [375, 1280]) await one(url, w, 900, `page-${name}-${w}.png`);
  }
  if (mode === 'workcheck') {
    for (const path of ['/work/', `/work/${process.argv[3]}/`, '/who-we-help/dentists/', '/services/social-content-at-volume/', '/'])
      for (const w of [320, 375, 768, 1280, 1440]) {
        const p = await page(DEV + path, w, 900); await p.settle();
        console.log(path, w, await p.run(`JSON.stringify({overflowX:document.documentElement.scrollWidth>innerWidth,strip:!!document.querySelector('#our-work'),cards:document.querySelectorAll('.wcard,[data-piece]').length})`));
        await p.close();
      }
  }
  if (mode === 'work') {
    const slug = process.argv[3], out = 'design-drafts/work-portfolio';
    rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
    const one = async (url, w, h, file, { full = true, before } = {}) => {
      const p = await page(url, w, h); await p.settle(); if (before) { await p.run(before); await sleep(600); }
      await p.shot(join(out, file), full); await p.close(); console.log('  ' + file);
    };
    const see = (sel) => `document.documentElement.style.scrollBehavior='auto';document.querySelector('${sel}').scrollIntoView({block:'center'})`;
    for (const w of [375, 1280]) {
      const h = w < 600 ? 812 : 800;
      await one(DEV + '/work/', w, 900, `work-${w}.png`);
      await one(DEV + `/work/${slug}/`, w, 900, `brand-${w}.png`);
      await one(DEV + `/work/${slug}/`, w, h, `player-${w}.png`, { full: false, before: `document.querySelector('[data-piece]').click()` });
      await one(DEV + '/who-we-help/dentists/', w, h, `dentists-strip-${w}.png`, { full: false, before: see('#our-work') });
      await one(DEV + '/', w, h, `home-row-${w}.png`, { full: false, before: see('#our-work') });
      await one(DEV + '/', w, h, `work-menu-${w}.png`, { full: false, before: w < 600 ? `document.getElementById('menuOpen').click();[...document.querySelectorAll('.acc__btn')].find(b=>b.textContent.trim().startsWith('Work')).click()` : `document.querySelector('[data-menu="work"]').click()` });
    }
  }
} finally { chrome.kill(); }
