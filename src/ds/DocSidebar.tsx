import type { Root } from 'fumadocs-core/page-tree';
import { categoryNodes, categoryOf } from '../lib/categories';
import { PageTree } from './PageTree';

// The pages of the category the reader is in, always visible from 64rem up and
// scrolling on its own when long. Renders nothing for a page in no category.
export function DocSidebar({ tree, current }: { tree: Root; current: string }) {
  const category = categoryOf(current);
  if (!category) return null;
  return (
    <nav className="doc-side" aria-label={`${category.title} pages`}>
      <p className="doc-side-title">{category.title}</p>
      <PageTree nodes={categoryNodes(tree, category)} current={current} />
    </nav>
  );
}
