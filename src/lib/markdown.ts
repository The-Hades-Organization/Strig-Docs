import { renderPlaceholder } from 'fumadocs-core/mdx-plugins/remark-llms.runtime';
import { markdownPath } from './markdown-path';
import { absoluteUrl } from './site';
import { listPages, type SitePage } from './pages';
import { source } from './source';

type Placeholder = { name: string | null; children: string; attributes: Record<string, unknown> };

const str = (v: unknown): string => {
  if (typeof v === 'string') return v;
  if (v && typeof v === 'object' && 'value' in v) {
    const raw = String((v as { value: unknown }).value).trim();
    try {
      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed === 'string') return parsed;
    } catch {
      // Not a JSON string (a number or a template literal): use it as written.
    }
    return raw.replace(/^`|`$/g, '');
  }
  return '';
};

const quote = (text: string) =>
  text
    .trim()
    .split('\n')
    .map((line) => (line ? `> ${line}` : '>'))
    .join('\n');

// A component becomes the markdown a reader of the page would take from it.
// Anything interactive (the bench) has no text form and is dropped.
const renderers: Record<string, (p: Placeholder) => string> = {
  ApiGroup: (p) => `\n${p.children.trim()}\n`,
  ApiWide: (p) => `\n${p.children.trim()}\n`,
  ApiItem: (p) => {
    const hashes = '#'.repeat(str(p.attributes.level) === '4' ? 4 : 3);
    const badges = [
      p.attributes.added ? `Added in ${str(p.attributes.added)}.` : '',
      p.attributes.changed ? `Changed in ${str(p.attributes.changed)}.` : '',
    ].filter(Boolean);
    return [
      `\n${hashes} ${str(p.attributes.name)}`,
      badges.length ? `*${badges.join(' ')}*` : '',
      `\`\`\`\n${str(p.attributes.sig)}\n\`\`\``,
      p.children.trim(),
    ]
      .filter(Boolean)
      .join('\n\n')
      .concat('\n');
  },
  // Plain elements that the pages write as JSX: an anchor target, a heading-styled
  // paragraph, a code span with a language.
  a: () => '',
  p: (p) => `\n${p.children.trim()}\n`,
  code: (p) => `\`${p.children.trim().replace(/\{'([^']*)'\}/g, '$1')}\``,
  BenchRef: () => '',
  Callout: (p) => {
    const kind = str(p.attributes.kind) || 'note';
    const title =
      str(p.attributes.title) ||
      ({ note: 'Note', warning: 'Warning', breaking: 'Breaking change' } as Record<string, string>)[kind] ||
      'Note';
    return `\n${quote(`**${title}**\n\n${p.children.trim()}`)}\n`;
  },
  CardLink: (p) => {
    const text = p.children.trim().replace(/\s*\n\s*/g, ' ');
    return `\n- [${str(p.attributes.title)}](${str(p.attributes.href)})${text ? `: ${text}` : ''}\n`;
  },
  CellPick: (p) => p.children,
  Kbd: (p) => `\`${p.children.trim()}\``,
  Run: () => '',
  Seal: (p) => `**${str(p.attributes.verdict)}**`,
  Tab: (p) => `\n**${str(p.attributes.label)}**\n\n${p.children.trim()}\n`,
  Tabs: (p) => `\n${p.children.trim()}\n`,
  VerdictTag: (p) => str(p.attributes.verdict),
  VersionBadge: (p) => {
    const kind = str(p.attributes.kind) || 'added';
    const label = ({ added: 'Added in', changed: 'Changed in', deprecated: 'Deprecated in' } as Record<string, string>)[kind] ?? 'Added in';
    return `*${label} ${str(p.attributes.version)}.*`;
  },
};

const rendererMap = Object.fromEntries(
  Object.entries(renderers).map(([name, fn]) => [name, async (p: Placeholder) => fn(p)]),
);

/** Markdown for one docs page, with its title as the first heading. */
export async function pageMarkdown(slugs: string[]): Promise<string | null> {
  const page = source.getPage(slugs);
  if (!page) return null;
  const body = await renderPlaceholder(await page.data.getText('processed'), rendererMap);
  // Links between pages point at the markdown of the target, on the full domain.
  const linked = body.replace(/\]\((\/docs(?:\/[\w-]+)*)(#[^)]*)?\)/g, (_m, path: string, hash = '') =>
    `](${absoluteUrl(markdownPath(path))}${hash})`,
  );
  return `# ${page.data.title}\n\n${linked.replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

/** The markdown of each docs page at `paths`, in that order. */
export async function docsMarkdown(paths: string[]): Promise<(SitePage & { markdown: string })[]> {
  const byPath = new Map(listPages().map((page) => [page.path, page]));
  return Promise.all(
    paths.flatMap((path) => {
      const page = byPath.get(path);
      if (!page) return [];
      return [
        pageMarkdown(path.split('/').slice(2)).then((markdown) => ({ ...page, markdown: markdown ?? '' })),
      ];
    }),
  );
}

/** Static params for the `.md` routes, by depth. */
export const slugsAtDepth = (depth: number) =>
  source
    .generateParams()
    .map((p) => p.slug ?? [])
    .filter((s) => s.length === depth);

export const markdownResponse = (body: string | null) =>
  body === null
    ? new Response('Not found', { status: 404 })
    : new Response(body, {
        headers: { 'content-type': 'text/markdown; charset=utf-8', vary: 'Accept' },
      });
