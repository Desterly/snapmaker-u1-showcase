import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { build } from 'esbuild';
await mkdir('.cache', { recursive: true });
await build({ entryPoints: ['tests/fixtures/printer.ts'], outfile: '.cache/fixture.js', bundle: true, format: 'esm', target: 'es2022' });
const routes = new Map([
  ['/', ['examples/preview.html', 'text/html']],
  ['/showcase.js', ['dist/snapmaker-u1-showcase.js', 'text/javascript']],
  ['/fixture.js', ['.cache/fixture.js', 'text/javascript']],
  ['/studio-reference.png', ['.cache/studio-reference.png','image/png']],
  ['/preview-camera.svg', ['examples/preview-camera.svg','image/svg+xml']],
  ['/preview-model.svg', ['examples/preview-model.svg','image/svg+xml']],
  ['/snapmaker_u1_card/card/snapmaker-u1-card.js', ['.cache/ironoxx.js','text/javascript']],
  ['/provider.js', ['.cache/ironoxx.js', 'text/javascript']]
]);
const server = createServer(async (req, res) => {
  const route = routes.get(new URL(req.url, 'http://localhost').pathname);
  if (!route) { res.writeHead(404); res.end('Not found'); return; }
  try { res.writeHead(200, { 'Content-Type': route[1], 'Cache-Control': 'no-store' }); res.end(await readFile(route[0])); }
  catch { res.writeHead(404); res.end('Local test asset missing; prepare the official-provider test cache.'); }
});
server.listen(4173, '127.0.0.1', () => console.log('Synthetic local preview at http://127.0.0.1:4173 (no printer connection)'));
