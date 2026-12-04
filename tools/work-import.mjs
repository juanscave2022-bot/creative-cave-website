// Client work importer. Reads the private ledger, pulls each clip, cuts it to the web spec
// and fills in the brand file. Safe to run again: anything already pulled or cut is skipped.
//
//   node tools/work-import.mjs                    -> two clips per brand and type
//   node tools/work-import.mjs --per 4            -> four per brand and type
//   node tools/work-import.mjs --brand joia-skin  -> one brand only
//   node tools/work-import.mjs --dry              -> list what would happen, pull nothing
//   node tools/work-import.mjs --sync             -> pull nothing, just send anything not yet on the host
//
// The ledger is a CSV kept OUTSIDE this repo: type,client,brand,url,hold
//   type   Podcast, Social Content or BTS
//   brand  the brand name exactly as in src/content/work
//   url    an Instagram reel link or a Frame.io share link
//   hold   yes = cut the clip but leave released: false (kids, patients, anything waiting on a release)
// Links never go in this repo. File names are a short hash of the link, so they give nothing away.
//
// Where the cut clips go:
//   With a video host (a Vercel Blob store) they are cut to <store>/web on the drive and uploaded. The repo holds no video.
//   The host is on when its address is in src/data/work-media.json and its write token is in <store>/blob.env
//   (one line: BLOB_READ_WRITE_TOKEN=...). The token never goes in this repo.
//   With no host they are cut into static/media/work, and the run stops at 150 MB.
//
// Needs: Google Chrome, yt-dlp, ffmpeg, cwebp.
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';

const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? fallback : (process.argv[i + 1] ?? true); };
const STORE = arg('store', process.env.WORK_STORE || '/Volumes/PP SSD 1/creative-cave-work');
const LEDGER = arg('ledger', join(STORE, 'ledger.csv'));
const PER = Number(arg('per', 2)), ONLY = arg('brand', null), DRY = process.argv.includes('--dry');
const LIMIT_MB = 150, MAX_SECONDS = 45;
const HOST_FILE = 'src/data/work-media.json', TOKEN_FILE = join(STORE, 'blob.env');
const TOKEN = process.env.BLOB_READ_WRITE_TOKEN || (existsSync(TOKEN_FILE) ? readFileSync(TOKEN_FILE, 'utf8').match(/BLOB_READ_WRITE_TOKEN=["']?([^"'\s]+)/)?.[1] : '') || '';
const HOSTED = Boolean(TOKEN), SYNC = process.argv.includes('--sync');
const CONTENT = 'src/content/work', MEDIA = HOSTED ? join(STORE, 'web') : 'static/media/work';
mkdirSync(MEDIA, { recursive: true });
const TYPES = { podcast: 'podcast', 'social content': 'social', social: 'social', bts: 'bts' };

if (!existsSync(LEDGER)) { console.error(`No ledger at ${LEDGER}. Plug in the drive or pass --ledger <file>.`); process.exit(1); }
const SRC = join(STORE, 'src'); mkdirSync(SRC, { recursive: true });

// ---------- ledger ----------
const csv = (text) => text.split(/\r?\n/).filter(Boolean).map((line) => {
  const out = []; let cur = '', q = false;
  for (const ch of line) { if (ch === '"') q = !q; else if (ch === ',' && !q) { out.push(cur); cur = ''; } else cur += ch; }
  out.push(cur); return out.map((s) => s.trim());
});
const norm = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
const brands = Object.fromEntries(readdirSync(CONTENT).filter((f) => f.endsWith('.md')).map((f) => {
  const name = readFileSync(join(CONTENT, f), 'utf8').match(/^name:\s*"?(.*?)"?\s*$/m)?.[1] ?? '';
  return [norm(name), f.replace(/\.md$/, '')];
}));
const rows = csv(readFileSync(LEDGER, 'utf8')).slice(1).map(([type, , brand, url, hold]) => ({
  type: TYPES[(type || '').toLowerCase()], slug: brands[norm(brand || '')], brand, url,
  hold: /^y/i.test(hold || ''), key: createHash('sha1').update(url || '').digest('hex').slice(0, 8),
}));
const skipped = rows.filter((r) => !r.type || !r.slug || !r.url);
const picked = []; const seen = {};
for (const r of rows) {
  if (!r.type || !r.slug || !r.url || (ONLY && r.slug !== ONLY)) continue;
  const k = `${r.slug}/${r.type}`; seen[k] = (seen[k] || 0) + 1;
  if (seen[k] <= PER) picked.push({ ...r, turn: seen[k] });
}
picked.sort((a, b) => a.turn - b.turn);   // every brand gets its first clip before any brand gets a second, in case the size limit cuts the run short
console.log(`${rows.length} rows in the ledger, ${picked.length} picked (${PER} per brand and type), ${skipped.length} skipped for a missing brand, type or link.`);
if (DRY && !SYNC) { for (const r of picked) console.log(`  ${r.slug}  ${r.type}-${r.key}${r.hold ? '  (hold)' : ''}`); process.exit(0); }

// ---------- pulling ----------
const sh = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).toString();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let chrome = null; const PORT = 9344;
async function browser() {
  if (chrome) return;
  chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${join(tmpdir(), 'cc-work-import')}`, '--remote-allow-origins=*', '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--window-size=1280,900', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { await fetch(`http://127.0.0.1:${PORT}/json/version`); return; } catch { await sleep(200); } }
  throw new Error('Chrome did not start');
}
// A Frame.io share page asks its stream server for one master playlist. Open the page, wait for that request.
async function frameMaster(url) {
  await browser();
  const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let master = '', id = 0;
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.method === 'Network.requestWillBeSent' && !master && /\/manifest\/hls\/master|\/encode-hls\//.test(d.params.request.url)) master = d.params.request.url; };
  const send = (method, params = {}) => ws.send(JSON.stringify({ id: ++id, method, params }));
  send('Network.enable'); send('Page.enable'); send('Page.navigate', { url });
  for (let i = 0; i < 80 && !master; i++) await sleep(250);
  ws.close(); await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`).catch(() => {});
  if (!master) throw new Error('no playlist on the share page (expired or private link?)');
  return master;
}
async function pull(r) {
  const out = join(SRC, `${r.key}.mp4`);
  if (existsSync(out) && statSync(out).size > 50_000) return out;
  if (/instagram\.com/.test(r.url)) {
    sh('yt-dlp', ['-q', '--no-warnings', '--no-playlist', '-f', 'bv*[height<=1280]+ba/b[height<=1280]/b', '--merge-output-format', 'mp4', '-o', out, r.url]);
    try { r.uploadDate = sh('yt-dlp', ['-q', '--no-warnings', '--print', 'upload_date', '--skip-download', r.url]).trim().replace(/^(\d{4})(\d\d)(\d\d)$/, '$1-$2-$3'); writeFileSync(out + '.date', r.uploadDate); } catch {}
  } else if (/f\.io|frame\.io/.test(r.url)) {
    const master = await frameMaster(r.url);
    sh('ffmpeg', ['-v', 'error', '-y', '-allowed_extensions', 'ALL', '-allowed_segment_extensions', 'ALL', '-extension_picky', '0', '-i', master, '-t', String(MAX_SECONDS * 4), '-c', 'copy', out]);   // best rendition in the playlist, first few minutes only so a full episode is not pulled whole
  } else throw new Error('link is neither Instagram nor Frame.io');
  return out;
}

// ---------- cutting ----------
const mediaMB = () => { let n = 0; const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); const s = statSync(p); if (s.isDirectory()) walk(p); else if (!/README/.test(f)) n += s.size; } }; walk(MEDIA); return n / 1e6; };
function cut(r, src) {
  const dir = join(MEDIA, r.slug); mkdirSync(dir, { recursive: true });
  const base = `${r.type}-${r.key}`, mp4 = join(dir, `${base}.mp4`), loop = join(dir, `${base}-loop.mp4`), webp = join(dir, `${base}.webp`);
  const p = JSON.parse(sh('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', src]));
  const w = p.streams[0].width, h = p.streams[0].height, dur = Math.min(Number(p.format.duration), MAX_SECONDS);
  const ratio = w / h, aspect = ratio < 0.8 ? '9:16' : ratio > 1.3 ? '16:9' : '1:1', wide = aspect === '16:9';
  const at = String(Math.min(2, dur / 4));
  if (!existsSync(mp4)) sh('ffmpeg', ['-v', 'error', '-y', '-i', src, '-t', String(MAX_SECONDS), '-vf', `scale='min(${wide ? 1280 : 720},iw)':-2`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '27',
    '-maxrate', wide ? '800k' : '600k', '-bufsize', '2M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '64k', '-ac', '2', '-movflags', '+faststart', mp4]);
  if (!existsSync(loop)) sh('ffmpeg', ['-v', 'error', '-y', '-ss', at, '-i', src, '-t', '6', '-an', '-vf', `scale='min(${wide ? 640 : 400},iw)':-2`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-maxrate', '400k', '-bufsize', '800k', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', loop]);
  if (!existsSync(webp)) { const png = join(tmpdir(), `${base}.png`); sh('ffmpeg', ['-v', 'error', '-y', '-ss', at, '-i', src, '-frames:v', '1', '-vf', `scale='min(${wide ? 960 : 540},iw)':-2`, png]); sh('cwebp', ['-quiet', '-q', '72', png, '-o', webp]); rmSync(png); }
  const s = Math.round(dur), date = r.uploadDate || (existsSync(src + '.date') ? readFileSync(src + '.date', 'utf8') : '');
  return { id: base, type: r.type, file: `${base}.mp4`, preview: `${base}-loop.mp4`, poster: `${base}.webp`, aspect, duration: `PT${s >= 60 ? Math.floor(s / 60) + 'M' : ''}${s % 60}S`, uploadDate: date, released: !r.hold };
}

// ---------- host ----------
// Sends every cut file the host does not have yet. What went up is noted in <store>/web/uploaded.json, so a rerun sends only new files.
const MIME = { mp4: 'video/mp4', webp: 'image/webp', vtt: 'text/vtt' };
async function sync() {
  const { put } = await import('@vercel/blob');
  const note = join(MEDIA, 'uploaded.json'), sent = existsSync(note) ? JSON.parse(readFileSync(note, 'utf8')) : {};
  const files = []; const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (!f.startsWith('.') && MIME[f.split('.').pop()]) files.push(p); } }; walk(MEDIA);   // the drive adds ._ sidecar files, skip them
  let n = 0, base = '';
  for (const p of files) {
    const rel = relative(MEDIA, p).split('\\').join('/'), size = statSync(p).size;
    if (sent[rel] === size) continue;
    const b = await put(`work/${rel}`, readFileSync(p), { access: 'public', token: TOKEN, addRandomSuffix: false, allowOverwrite: true, contentType: MIME[rel.split('.').pop()], cacheControlMaxAge: 31536000 });
    base = b.url.slice(0, b.url.indexOf('/work/') + 5); sent[rel] = size; n += 1;
    writeFileSync(note, JSON.stringify(sent, null, 1));
  }
  if (base) writeFileSync(HOST_FILE, JSON.stringify({ base }, null, 2) + '\n');
  console.log(`Host: ${n} files sent, ${Object.keys(sent).length} there in all.`);
}
if (SYNC) { if (!HOSTED) { console.error(`No host token. Put BLOB_READ_WRITE_TOKEN=... in ${TOKEN_FILE}.`); process.exit(1); } await sync(); process.exit(0); }

// ---------- brand file ----------
// Rewrites the pieces block only. A piece that is already there keeps its title, captions, vtt and released value,
// so a hold or a title set by hand survives the next run. Empty placeholders are dropped once a brand has real clips.
function wire(slug, fresh) {
  const file = join(CONTENT, `${slug}.md`), text = readFileSync(file, 'utf8');
  const m = text.match(/^(---\n[\s\S]*?\n)pieces:[^\n]*\n([\s\S]*?)(---\n[\s\S]*)$/);
  if (!m) throw new Error(`no pieces block in ${file}`);
  const old = m[2].split(/\n(?=  - id:)/).map((b) => Object.fromEntries([...b.matchAll(/^\s+(?:- )?(\w+):[ \t]*(.*)$/gm)].map((x) => [x[1], x[2].replace(/^"|"$/g, '')]))).filter((o) => o.id && o.file);
  const byId = new Map(old.map((o) => [o.id, o]));
  for (const f of fresh) { const o = byId.get(f.id); byId.set(f.id, o ? { ...f, title: o.title, captions: o.captions, vtt: o.vtt, released: o.released, uploadDate: f.uploadDate || o.uploadDate } : f); }
  const order = { podcast: 0, social: 1, bts: 2 };
  const all = [...byId.values()].sort((a, b) => order[a.type] - order[b.type]);
  const block = all.map((p) => [`  - id: ${p.id}`, `    type: ${p.type}`, `    title: ${p.title || ''}`, `    file: ${p.file}`, `    preview: ${p.preview}`, `    poster: ${p.poster}`, `    aspect: "${p.aspect}"`,
    `    duration: ${p.duration}`, `    uploadDate: ${p.uploadDate || ''}`, `    captions: ${p.captions || 'burned'}`, ...(p.vtt ? [`    vtt: ${p.vtt}`] : []), `    released: ${p.released}`].map((l) => l.trimEnd()).join('\n')).join('\n');
  writeFileSync(file, `${m[1]}pieces:\n${block}\n${m[3]}`);
}

// ---------- run ----------
const done = {}, failed = [];
try {
  for (const r of picked) {
    if (!HOSTED && mediaMB() > LIMIT_MB - 6) { console.log(`Stopped: the media folder is at ${mediaMB().toFixed(0)} MB and the limit is ${LIMIT_MB} MB. More clips need a video host, and that goes to Teddy.`); break; }
    try {
      const piece = cut(r, await pull(r));
      (done[r.slug] ||= []).push(piece);
      console.log(`  ok    ${r.slug}  ${piece.id}  ${piece.aspect}  ${piece.duration}${r.hold ? '  (hold)' : ''}`);
    } catch (e) { failed.push(`${r.slug} ${r.type}-${r.key}: ${String(e.stderr || e.message).trim().split('\n').pop().slice(0, 140)}`); console.log(`  FAIL  ${r.slug}  ${r.type}-${r.key}`); }
  }
  for (const [slug, pieces] of Object.entries(done)) wire(slug, pieces);
  if (HOSTED) await sync();
} finally { chrome?.kill(); }
console.log(`\n${Object.values(done).flat().length} clips in ${Object.keys(done).length} brand files. Media folder: ${mediaMB().toFixed(1)} MB${HOSTED ? ' on the drive, served from the host' : ` of ${LIMIT_MB} MB`}.`);
if (failed.length) console.log(`Failed:\n  ${failed.join('\n  ')}`);
