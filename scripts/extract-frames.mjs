// Cross-platform frame extractor (Windows / Mac / Linux). Needs ffmpeg + ffprobe in PATH.
// Run from the project root:  node scripts/extract-frames.mjs
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, readdirSync, existsSync } from 'node:fs';

const FPS = 24;
const DESKTOP_W = 1280; // px wide (was 1600: too heavy for 700+ frames in memory)
const MOBILE_W = 640;
const V = (n) => `public/videos/${n}.mp4`;
const V01 = V('kernel-v01-cob-to-helix');
const V02 = V('kernel-v02-helix-to-seed');
const V03 = V('kernel-v03-sprout-to-roots');
const V04 = V('kernel-v04-roots-to-field');
const V05 = V('kernel-v05-field-to-grid');
const V06 = V('kernel-v06-grid-to-kernel');

for (const f of [V01, V02, V03, V04, V05, V06]) {
  if (!existsSync(f)) {
    console.error(`Missing video: ${f}\nPut the 6 clips in public/videos/ with these exact names.`);
    process.exit(1);
  }
}

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  if (r.error) {
    console.error(`Could not run "${cmd}". Install ffmpeg and add it to PATH (winget install Gyan.FFmpeg).`);
    process.exit(1);
  }
  if (r.status !== 0) {
    console.error(r.stderr);
    process.exit(r.status ?? 1);
  }
  return r.stdout.trim();
};
const ff = (args) => run('ffmpeg', ['-y', '-v', 'error', ...args]);
const half = (f) =>
  (parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', f])) / 2).toFixed(3);

const sets = [
  { dir: 'public/frames', w: DESKTOP_W, q: '5' },
  { dir: 'public/frames-sm', w: MOBILE_W, q: '6' },
];
for (const { dir } of sets) {
  rmSync(dir, { recursive: true, force: true });
  for (const s of ['s1', 's2', 's3', 's4', 's5', 's6', 's7']) mkdirSync(`${dir}/${s}`, { recursive: true });
}

const h1 = half(V01);
const h2 = half(V02);

for (const { dir, w, q } of sets) {
  const vf = `fps=${FPS},scale=${w}:-2`;
  const out = (s) => `${dir}/${s}/f_%04d.jpg`;
  console.log(`\n== ${dir} (${w}px) ==`);
  console.log('s1'); ff(['-i', V01, '-t', h1, '-vf', vf, '-q:v', q, out('s1')]);
  console.log('s2');
  ff(['-ss', h1, '-i', V01, '-t', h2, '-i', V02, '-filter_complex',
      `[0:v][1:v]concat=n=2:v=1:a=0,${vf}`, '-q:v', q, out('s2')]);
  console.log('s3'); ff(['-ss', h2, '-i', V02, '-vf', vf, '-q:v', q, out('s3')]);
  console.log('s4'); ff(['-i', V03, '-vf', vf, '-q:v', q, out('s4')]);
  console.log('s5'); ff(['-i', V04, '-vf', vf, '-q:v', q, out('s5')]);
  console.log('s6'); ff(['-i', V05, '-vf', vf, '-q:v', q, out('s6')]);
  console.log('s7'); ff(['-i', V06, '-vf', `${vf},reverse`, '-q:v', q, out('s7')]);
}

console.log('\nFrame counts (must match frameCount in src/data/scenes.js):');
for (const s of ['s1', 's2', 's3', 's4', 's5', 's6', 's7'])
  console.log(`  ${s}: ${readdirSync(`public/frames/${s}`).filter((f) => f.endsWith('.jpg')).length}`);
console.log('\nDone. Now run: npm run dev');
