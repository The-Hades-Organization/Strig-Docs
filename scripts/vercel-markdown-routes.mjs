// Adds the `Accept: text/markdown` routes to the Vercel Build Output.
//
// `vercel.json` rewrites end up after `{"handle":"filesystem"}` in the generated
// `.vercel/output/config.json`. The HTML of every docs page is a static file, so
// the filesystem step answers first and the rewrite never runs. Routes placed
// before the filesystem step run first, so the markdown is served instead.
//
// The Vercel CLI merges `vercel.json` into this config after the build command
// finishes and keeps the routes that are already there. Outside Vercel the
// output directory does not exist and the script does nothing.
//
// The `rewrites` stay in `vercel.json` on purpose: without any rewrite the CLI
// moves its 404 `error` phase ahead of the filesystem step and breaks the
// order of the routes (checked with vercel@66.5.0). They are a harmless
// fallback after the filesystem step.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const file = '.vercel/output/config.json';
if (!existsSync(file)) {
  console.log('[markdown-routes] no Vercel Build Output, skipped');
  process.exit(0);
}

const config = JSON.parse(readFileSync(file, 'utf8'));
const routes = config.routes ?? [];
const filesystem = routes.findIndex((route) => route.handle === 'filesystem');
if (filesystem === -1) {
  console.error('[markdown-routes] no filesystem handler in config.json');
  process.exit(1);
}

const accept = [{ type: 'header', key: 'accept', value: '(?i).*text/markdown.*' }];
const headers = {
  'Content-Type': 'text/markdown; charset=utf-8',
  Vary: 'Accept',
};

const added = [
  { src: '^/docs/?$', has: accept, dest: '/docs/index.md', headers },
  { src: '^/docs/((?!.*\\.md$).+?)/?$', has: accept, dest: '/docs/$1.md', headers },
];

const known = new Set(routes.map((route) => route.src));
const fresh = added.filter((route) => !known.has(route.src));
routes.splice(filesystem, 0, ...fresh);
config.routes = routes;
writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`);
console.log(`[markdown-routes] added ${fresh.length} route(s) before the filesystem step`);
