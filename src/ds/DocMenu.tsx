import type { Root } from 'fumadocs-core/page-tree';
import { CATEGORIES, categoryNodes, categoryOf } from '../lib/categories';
import { PageTree } from './PageTree';

// The phone menu's content: every category, the reader's own open with its
// pages. Each is a native disclosure, so it works without scripts.
export function DocMenu({ tree, current }: { tree: Root; current?: string }) {
  const active = current ? categoryOf(current) : undefined;
  return (
    <div className="doc-menu">
      {CATEGORIES.map((category) => (
        <details key={category.id} className="doc-menu-group" open={category === active ? true : undefined}>
          <summary>{category.title}</summary>
          <PageTree nodes={categoryNodes(tree, category)} current={current ?? ''} />
        </details>
      ))}
    </div>
  );
}
