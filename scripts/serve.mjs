// Static server that applies the headers, redirects and rewrites in site.config.json. SITE_ROOT
// points to the published files in production; the repository root is the default for local
// runs and tests.
// Usage: node scripts/serve.mjs [port]      default 4175
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE_ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');
const ROOT = (process.env.SITE_ROOT ?? SOURCE_ROOT).replace(/[\\/]$/, '');
const DEFAULT_PORT = 4175;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};
const DEFAULT_CACHE = 'public, max-age=0, must-revalidate';
// Errors must not inherit a long-cache rule, or the CDN keeps serving a 404 after the file is back.
const ERROR_CACHE = 'no-store';

// Source patterns (Vercel syntax): "(.*)" is a regex group, ":name" matches one path segment.
const toPattern = (source) =>
  new RegExp('^' + source.replace(/\.(?!\*)/g, '\\.').replace(/:\w+/g, '[^/]+') + '$');

function loadRules(config) {
  return {
    headers: config.headers.map((rule) => ({
      pattern: toPattern(rule.source),
      headers: Object.fromEntries(rule.headers.map((h) => [h.key, h.value])),
    })),
    redirects: config.redirects.map((r) => ({ ...r, pattern: toPattern(r.source) })),
    rewrites: config.rewrites.map((r) => ({ ...r, pattern: toPattern(r.source) })),
  };
}

// Supports the "host" condition of the `has` field, the only one site.config.json uses.
const hostMatches = (rule, host) =>
  (rule.has ?? []).every((cond) => cond.type === 'host' && cond.value === host);

function findRedirect(rules, pathname, host) {
  for (const rule of rules.redirects) {
    const match = rule.pattern.exec(pathname);
    if (match && hostMatches(rule, host)) {
      return { ...rule, location: rule.destination.replace(/\$(\d)/g, (_, i) => match[Number(i)] ?? '') };
    }
  }
  return null;
}

const headersFor = (rules, pathname) =>
  rules.headers
    .filter((rule) => rule.pattern.test(pathname))
    .reduce((acc, rule) => ({ ...acc, ...rule.headers }), {});

// Safari upgrades localhost assets to https too, which this http-only server cannot answer.
const LOCAL_HOSTS = ['localhost', '127.0.0.1'];
const CSP = 'Content-Security-Policy';
const withoutUpgrade = (headers) =>
  headers[CSP] ? { ...headers, [CSP]: headers[CSP].replace(/;\s*upgrade-insecure-requests/, '') } : headers;

async function resolveFile(urlPath) {
  const file = normalize(join(ROOT, decodeURIComponent(urlPath)));
  if (file !== ROOT && !file.startsWith(ROOT + sep)) return null; // no ../ escapes
  const info = await stat(file).catch(() => null);
  if (info?.isDirectory()) return resolveFile(join(urlPath, 'index.html'));
  return info ? file : null;
}

export async function createHandler() {
  const rules = loadRules(JSON.parse(await readFile(join(SOURCE_ROOT, 'site.config.json'), 'utf8')));

  return async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const { pathname } = url;
    const host = (req.headers.host ?? '').replace(/:\d+$/, '');
    const siteHeaders = headersFor(rules, pathname);
    const headers = LOCAL_HOSTS.includes(host) ? withoutUpgrade(siteHeaders) : siteHeaders;
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { ...headers, 'Cache-Control': ERROR_CACHE, Allow: 'GET, HEAD' }).end();
        return;
      }
      const redirect = findRedirect(rules, pathname, host);
      if (redirect) {
        res.writeHead(redirect.permanent ? 308 : 307, { ...headers, Location: redirect.location + url.search }).end();
        return;
      }
      const rewrite = rules.rewrites.find((r) => r.pattern.test(pathname));
      const file = await resolveFile(rewrite ? rewrite.destination : pathname);
      if (!file) {
        res.writeHead(404, { ...headers, 'Cache-Control': ERROR_CACHE, 'Content-Type': 'text/plain' }).end('not found');
        return;
      }
      const body = await readFile(file);
      res.writeHead(200, {
        'Cache-Control': DEFAULT_CACHE,
        ...headers,
        'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
      }).end(body);
    } catch (err) {
      console.error(`[serve] ${pathname}:`, err.message);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('server error');
    }
  };
}

const isMain = process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.argv[2] ?? process.env.PORT ?? DEFAULT_PORT);
  const handler = await createHandler();
  for (const host of (process.env.SITE_HOSTS ?? '127.0.0.1').split(',')) {
    createServer(handler).listen(port, host, () => console.log(`serving ${ROOT} at http://${host}:${port}/`));
  }
}
