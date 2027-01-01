// node tools/timing.mjs NAME : reads films/NAME.txt (one spoken line per row) and guesses when each word is said.
// Good for building scenes before you have a voice. tools/align.py replaces it with the real timing of your recording.
import fs from 'node:fs';
const name = process.argv[2], lines = fs.readFileSync(`films/${name}.txt`, 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
let t = .1; const mk = [], words = [];
for (const line of lines) {
  const w = line.split(/\s+/), d = Math.max(.8, line.length / 15), q = w.map(x => x.length + 1.4), sum = q.reduce((a, b) => a + b);
  let c = 0;
  w.forEach((x, i) => { words.push([x.replace(/[.,?!"]+$/, ''), t + d * c / sum, t + d * (c + q[i]) / sum, false]); c += q[i]; });
  mk.push([t, t + d]); t += d + .3;
}
fs.writeFileSync(`films/${name}.time.json`, JSON.stringify({T: t + 1.2, mk, words}));
console.log(`${name}: ${lines.length} lines, ${(t + 1.2).toFixed(1)} s`);
