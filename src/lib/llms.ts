import type { Node } from 'fumadocs-core/page-tree';
import { docsMarkdown } from './markdown';
import { markdownPath } from './markdown-path';
import { listPages } from './pages';
import { SITE_NAME, SITE_TAGLINE, absoluteUrl } from './site';
import { source } from './source';

// Pages that matter less on a first read go under `## Optional`, which tells a
// reader with a small context window that it can skip them.
const OPTIONAL = new Set(['/docs/upgrading', '/docs/security', '/docs/benchmarks']);

type Section = { title: string; pages: string[] };

function collectPages(nodes: Node[]): string[] {
  return nodes.flatMap((node) => {
    if (node.type === 'page') return [node.url];
    if (node.type === 'folder') return [...(node.index ? [node.index.url] : []), ...collectPages(node.children)];
    return [];
  });
}

// One section per group of the page tree (a folder with its own meta.json); the
// pages that sit loose in the root meta.json share the first one.
function sections(): Section[] {
  const tree = source.getPageTree().children;
  const loose = tree.flatMap((node) => (node.type === 'page' ? [node.url] : []));
  const groups = tree.flatMap((node) =>
    node.type === 'folder'
      ? [{ title: String(node.name), pages: collectPages([node]) }]
      : [],
  );
  const main: Section[] = [
    { title: 'Docs', pages: loose.filter((url) => !OPTIONAL.has(url)) },
    ...groups,
  ];
  const optional = loose.filter((url) => OPTIONAL.has(url));
  return optional.length ? [...main, { title: 'Optional', pages: optional }] : main;
}

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();

/** `/llms.txt`, as described at https://llmstxt.org/. */
export function llmsTxt(): string {
  const byPath = new Map(listPages().map((page) => [page.path, page]));
  const out = [`# ${SITE_NAME}`, '', `> ${oneLine(SITE_TAGLINE)}`, ''];
  out.push(
    `Every page below is plain markdown. The whole documentation in one file is [llms-full.txt](${absoluteUrl('/llms-full.txt')}).`,
    '',
  );
  for (const section of sections()) {
    out.push(`## ${section.title}`, '');
    for (const path of section.pages) {
      const page = byPath.get(path);
      if (!page) continue;
      const note = oneLine(page.description);
      out.push(`- [${page.title}](${absoluteUrl(markdownPath(page.path))})${note ? `: ${note}` : ''}`);
    }
    out.push('');
  }
  return `${out.join('\n').trimEnd()}\n`;
}

/** `/llms-full.txt`: every docs page in page tree order, each under its title and URL. */
export async function llmsFullTxt(): Promise<string> {
  const pages = await docsMarkdown(collectPages(source.getPageTree().children));
  const parts = pages.map((page) => {
    // The page body starts with its own `# Title`; keep it and add the URL under it.
    const [heading, ...rest] = page.markdown.split('\n');
    return [heading, '', `URL: ${page.url}`, ...rest].join('\n').trimEnd();
  });
  return `${parts.join('\n\n---\n\n')}\n`;
}
