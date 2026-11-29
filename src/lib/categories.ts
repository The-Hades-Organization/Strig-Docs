import type { Node, Root } from 'fumadocs-core/page-tree';
import type { IconName } from '../ds/icons';

// The categories of the docs: the tabs under the header and, for the one the
// reader is in, the sidebar. A presentation layer only: the page tree, the URLs,
// the sitemap, llms.txt and the .md routes still come from the content folder.
// `items` are the first path segment under /docs (`index` is /docs itself), in
// the order the sidebar shows them.
export type Category = { id: string; title: string; icon: IconName; items: string[] };

export const CATEGORIES: Category[] = [
  { id: 'get-started', title: 'Get started', icon: 'play', items: ['index', 'getting-started', 'for-ai-agents'] },
  { id: 'modeling', title: 'Modeling', icon: 'shield-check', items: ['concepts', 'policy-language', 'modeling'] },
  { id: 'guides', title: 'Guides', icon: 'book-open', items: ['guides', 'tutorials'] },
  {
    id: 'integrations',
    title: 'Integrations',
    icon: 'terminal',
    items: ['javascript', 'web-frameworks', 'integrations', 'tools'],
  },
  { id: 'governance', title: 'Governance', icon: 'circle-check', items: ['governance', 'approvals', 'audit'] },
  {
    id: 'operations',
    title: 'Operations',
    icon: 'panel-top',
    items: ['storage', 'operations', 'security', 'benchmarks'],
  },
  { id: 'compare', title: 'Compare', icon: 'circle-minus', items: ['compare'] },
  { id: 'reference', title: 'Reference', icon: 'info', items: ['reference', 'upgrading'] },
];

// Short sidebar labels for pages whose titles are written for search results.
const LABELS: Record<string, string> = {
  '/docs/tutorials/typescript': 'TypeScript (Node and Bun)',
  '/docs/tutorials/axum': 'Axum (Rust)',
  '/docs/tutorials/fastapi': 'FastAPI (Python)',
  '/docs/compare': 'Overview',
  '/docs/compare/casbin': 'Casbin',
  '/docs/compare/openfga': 'OpenFGA',
  '/docs/compare/permify': 'Permify',
  '/docs/compare/oso': 'Oso',
  '/docs/compare/cedar': 'Cedar',
  '/docs/compare/gatehouse': 'Gatehouse',
};

export function itemKey(url: string): string {
  return url.replace(/^\/docs\/?/, '').split('/')[0] || 'index';
}

export function categoryOf(url: string): Category | undefined {
  const key = itemKey(url);
  return CATEGORIES.find((category) => category.items.includes(key));
}

function firstUrl(node: Node): string | undefined {
  if (node.type === 'page') return node.url;
  if (node.type === 'folder') {
    if (node.index) return node.index.url;
    for (const child of node.children) {
      const url = firstUrl(child);
      if (url) return url;
    }
  }
  return undefined;
}

function relabel(node: Node): Node {
  if (node.type === 'page') {
    const name = LABELS[node.url];
    return name ? { ...node, name } : node;
  }
  if (node.type === 'folder') {
    const indexUrl = node.index?.url;
    return {
      ...node,
      index: node.index ? (relabel(node.index) as typeof node.index) : undefined,
      // An index listed among the children is already the folder's own link.
      children: node.children.filter((child) => !(child.type === 'page' && child.url === indexUrl)).map(relabel),
    };
  }
  return node;
}

/** The nodes of one category, in the order of its `items`. */
export function categoryNodes(tree: Root, category: Category): Node[] {
  const nodes: Node[] = [];
  for (const key of category.items) {
    for (const node of tree.children) {
      const url = firstUrl(node);
      if (!url || itemKey(url) !== key) continue;
      const shown = relabel(node);
      // A folder with no page of its own, named as its category, would only
      // repeat the category's name as a heading: its pages go up a level.
      if (shown.type === 'folder' && !shown.index && String(shown.name) === category.title) {
        nodes.push(...shown.children);
      } else {
        nodes.push(shown);
      }
    }
  }
  return nodes;
}

export type FlatPage = { url: string; name: Node['name'] };

/** Every page of the nodes, in reading order (a folder's index first). */
export function flatPages(nodes: Node[]): FlatPage[] {
  const out: FlatPage[] = [];
  const walk = (node: Node) => {
    if (node.type === 'page') out.push({ url: node.url, name: node.name });
    else if (node.type === 'folder') {
      if (node.index) out.push({ url: node.index.url, name: node.name });
      node.children.forEach(walk);
    }
  };
  nodes.forEach(walk);
  return out.filter((page, i) => out.findIndex((p) => p.url === page.url) === i);
}

/** Where the category's tab leads: its first page. */
export function categoryHome(tree: Root, category: Category): string {
  return flatPages(categoryNodes(tree, category))[0]?.url ?? '/docs';
}

/** The page before and after `url`, inside its own category. */
export function neighbours(tree: Root, url: string): { prev?: FlatPage; next?: FlatPage } {
  const category = categoryOf(url);
  if (!category) return {};
  const pages = flatPages(categoryNodes(tree, category));
  const at = pages.findIndex((page) => page.url === url);
  if (at < 0) return {};
  return { prev: pages[at - 1], next: pages[at + 1] };
}

/** The folder a page sits in, when it is not that folder's own index. */
export function folderOf(tree: Root, url: string): { name: Node['name']; url: string } | undefined {
  const category = categoryOf(url);
  if (!category) return undefined;
  for (const node of categoryNodes(tree, category)) {
    if (node.type === 'folder' && node.index && node.index.url !== url && flatPages([node]).some((p) => p.url === url)) {
      return { name: node.name, url: node.index.url };
    }
  }
  return undefined;
}

/** Fails the build when a page belongs to no category, so none goes missing from the navigation. */
export function assertCategorized(urls: string[]): void {
  const lost = urls.filter((url) => !categoryOf(url));
  if (lost.length > 0) {
    throw new Error(`Pages with no category in src/lib/categories.ts: ${lost.join(', ')}`);
  }
}
