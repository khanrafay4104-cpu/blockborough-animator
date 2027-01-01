// node render.mjs still NAME            one picture per shot, in out/stills
// node render.mjs still NAME 1.5 4      pictures at 1.5 s and 4 s
// node render.mjs film NAME             the whole silent video, out/NAME.mp4
import {chromium} from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
process.chdir(ROOT);
const FPS = 30, [, , mode, name, ...times] = process.argv;
if (!['still', 'film'].includes(mode) || !/^[\w-]+$/.test(name || '')) {
  console.error('Usage: node render.mjs still|film NAME [seconds ...]');
  process.exit(1);
}
const timing = fs.readFileSync(`films/${name}.time.json`, 'utf8'), T = JSON.parse(timing).T;

// A tiny local server, so the browser can load the scene files.
const TYPES = {'.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg'};
const page = `<!doctype html><link rel=icon href="data:,"><script>window.TM=${timing}</script>
<script type=importmap>{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<script type=module src="/films/${name}.js"></script>`;
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (url === '/') return res.setHeader('content-type', 'text/html'), res.end(page);
  const file = path.join(ROOT, url);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file)) return res.statusCode = 404, res.end();
  res.setHeader('content-type', TYPES[path.extname(file)] || 'application/octet-stream');
  res.end(fs.readFileSync(file));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));

const mac = process.platform === 'darwin';
const browser = await chromium.launch({
  ...(process.env.CHROME ? {executablePath: process.env.CHROME} : {channel: 'chrome'}),
  args: mac ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist']
            : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
let failed = 0;
try {
  const p = await browser.newPage();
  p.on('console', m => m.type() === 'error' && console.error(m.text()));
  p.on('pageerror', e => { failed = 1; console.error('Scene error:', e.message, e.stack?.split('\n')[1] ?? ''); });
  await p.goto(`http://127.0.0.1:${server.address().port}/`);
  await p.waitForFunction('window.ready', null, {timeout: 60000});
  const grab = async t => Buffer.from((await p.evaluate(t => window.grab(t), t)).split(',')[1], 'base64');
  const t0 = Date.now(), secs = () => ((Date.now() - t0) / 1000).toFixed(1);
  if (mode === 'still') {
    let at = times.map(Number);
    if (!at.length) { const c = await p.evaluate('cuts'); at = c.map((x, i) => x + ((c[i + 1] ?? T) - x) * .6); }
    fs.rmSync('out/stills', {recursive: true, force: true});
    fs.mkdirSync('out/stills', {recursive: true});
    for (const [i, t] of at.entries()) fs.writeFileSync(`out/stills/${String(i).padStart(2, '0')}.jpg`, await grab(t));
    console.log(`${at.length} stills in out/stills, ${secs()} s`);
  } else {
    fs.mkdirSync('out', {recursive: true});
    const ff = spawn('ffmpeg', `-y -loglevel error -f image2pipe -framerate ${FPS} -c:v mjpeg -i - -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p out/${name}.mp4`.split(' '), {stdio: ['pipe', 'inherit', 'inherit']});
    const done = new Promise((ok, no) => { ff.on('error', () => no(new Error('ffmpeg was not found. Install it first.'))); ff.on('close', c => c ? no(new Error('ffmpeg failed')) : ok()); });
    done.catch(() => {});
    const n = Math.floor(T * FPS);
    for (let i = 0; i < n; i++) {
      if (!ff.stdin.write(await grab(i / FPS))) await Promise.race([new Promise(r => ff.stdin.once('drain', r)), done]);
      if (i % 60 === 0) console.log(`${i}/${n} frames`);
    }
    ff.stdin.end();
    await done;
    console.log(`out/${name}.mp4, ${n} frames, ${secs()} s`);
  }
} catch (e) { failed = 1; console.error(e.message); }
await browser.close();
server.close();
process.exit(failed);
