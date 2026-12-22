import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(root, process.argv[2] || 'pages/dist');
await mkdir(out, { recursive: true });
if ((await readdir(out)).length) throw new Error('Output directory must be empty');
await cp(path.join(root, 'site'), out, { recursive: true });
const bridge = path.join(out, 'free-bridge-v6.js');
const source = await readFile(bridge, 'utf8');
const updated = source.replace(
  /const defaultWorker='[^']*';/,
  'const defaultWorker=location.origin;'
);
if (source === updated && !source.includes('const defaultWorker=location.origin;')) {
  throw new Error('Worker configuration not found');
}
await writeFile(bridge, updated);
await cp(path.join(root, 'pages', '_worker.js'), path.join(out, '_worker.js'));
console.log('Cloudflare Pages files: ' + out);
