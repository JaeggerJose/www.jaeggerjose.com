// Checks that scripts/serve.mjs applies the site.config.json behaviour the site relies on.
// Run with: node --test tests/*.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, request } from 'node:http';
import { createHandler } from '../scripts/serve.mjs';

let server;
let base;

before(async () => {
  server = createServer(await createHandler());
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

const get = (path, init) => fetch(base + path, { redirect: 'manual', ...init });

test('serves index with site-wide security headers', async () => {
  const res = await get('/');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
  assert.match(res.headers.get('content-security-policy'), /default-src 'self'/);
});

// fetch() cannot set Host, so use a raw request.
const cspForHost = (host) => new Promise((resolve, reject) => {
  request(`${base}/`, { headers: { host } }, (res) => {
    res.resume();
    resolve(res.headers['content-security-policy']);
  }).on('error', reject).end();
});

test('upgrades insecure requests in production but not on localhost', async () => {
  assert.match(await cspForHost('www.jaeggerjose.com'), /upgrade-insecure-requests/);
  for (const host of ['localhost:4175', '127.0.0.1:4175']) {
    const csp = await cspForHost(host);
    assert.doesNotMatch(csp, /upgrade-insecure-requests/, host);
    assert.match(csp, /default-src 'self'/, host);
  }
});

test('applies path-specific Cache-Control rules', async () => {
  const css = await get('/css/style.css');
  assert.equal(css.status, 200);
  assert.equal(css.headers.get('cache-control'), 'public, max-age=31536000, immutable');
  const icon = await get('/favicon.svg');
  assert.equal(icon.headers.get('cache-control'), 'public, max-age=86400');
});

test('serves the journal page and sends old journal URLs to it', async () => {
  const page = await get('/journal/');
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /text\/html/);
  for (const path of ['/journal', '/journal.html']) {
    const res = await get(path);
    assert.equal(res.status, 308, path);
    assert.equal(res.headers.get('location'), '/journal/', path);
  }
});

// The site sends nosniff, so an image with the wrong type is not shown at all.
test('serves journal postcards as WebP images', async () => {
  const res = await get('/assets/journal/2026-map.webp');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'image/webp');
});

// fetch() ignores a custom Host header, so host-based rules go through node:http.
const getWithHost = (path, host) =>
  new Promise((resolve, reject) => {
    request(base + path, { headers: { host } }, (res) => {
      res.resume();
      resolve(res);
    }).on('error', reject).end();
  });

test('redirects the apex domain to www, keeping path and query', async () => {
  const res = await getWithHost('/robots.txt?x=1', 'jaeggerjose.com');
  assert.equal(res.statusCode, 308);
  assert.equal(res.headers.location, 'https://www.jaeggerjose.com/robots.txt?x=1');
  const www = await getWithHost('/robots.txt', 'www.jaeggerjose.com');
  assert.equal(www.statusCode, 200);
});

// The site is a single page now; old links land on it instead of a 404.
test('redirects retired works and garden pages home', async () => {
  for (const path of ['/works.html', '/works', '/garden', '/garden.html', '/garden/', '/garden/some-slug/']) {
    const res = await get(path);
    assert.equal(res.status, 308, path);
    assert.equal(res.headers.get('location'), '/', path);
  }
});

test('rejects path traversal and unknown files', async () => {
  assert.equal((await get('/%2e%2e/%2e%2e/etc/passwd')).status, 404);
  assert.equal((await get('/does-not-exist.html')).status, 404);
});

// A 404 under /css or /js used to inherit the 1-year immutable rule, so Cloudflare kept
// serving it after the files came back.
test('marks error responses as uncacheable, even on long-cache paths', async () => {
  for (const path of ['/css/missing.css', '/js/missing.js', '/does-not-exist.html']) {
    const res = await get(path);
    assert.equal(res.status, 404);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  }
  const post = await get('/css/style.css', { method: 'POST' });
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('cache-control'), 'no-store');
});

test('rejects methods other than GET and HEAD', async () => {
  assert.equal((await get('/', { method: 'POST' })).status, 405);
  assert.equal((await get('/', { method: 'HEAD' })).status, 200);
});

test('no longer serves the link-preview endpoint', async () => {
  assert.equal((await get('/api/og?url=https%3A%2F%2Fexample.com%2F')).status, 404);
});
