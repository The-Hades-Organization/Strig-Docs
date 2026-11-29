import type { Root } from 'fumadocs-core/page-tree';
import { neighbours } from '../lib/categories';
import { Icon } from './icons';

// Previous and next page, inside the page's own category.
export function Pager({ tree, current }: { tree: Root; current: string }) {
  const { prev, next } = neighbours(tree, current);
  if (!prev && !next) return null;
  return (
    <nav className="pager" aria-label="Previous and next page">
      {prev ? (
        <a className="pager-link" data-dir="prev" href={prev.url} rel="prev">
          <span className="pager-label">
            <Icon name="chevron-left" size={14} />
            Previous
          </span>
          <span className="pager-name">{prev.name}</span>
        </a>
      ) : (
        <span />
      )}
      {next ? (
        <a className="pager-link" data-dir="next" href={next.url} rel="next">
          <span className="pager-label">
            Next
            <Icon name="chevron-right" size={14} />
          </span>
          <span className="pager-name">{next.name}</span>
        </a>
      ) : null}
    </nav>
  );
}
