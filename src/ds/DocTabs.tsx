import type { Root } from 'fumadocs-core/page-tree';
import { CATEGORIES, categoryHome, categoryOf } from '../lib/categories';
import { Icon } from './icons';

// The categories as a row of tabs, each with its icon, in the bar under the
// header. The row scrolls on its own when it outgrows the width. `current` is
// the page URL; a page in no category (the 404) leaves every tab unmarked.
export function DocTabs({ tree, current }: { tree: Root; current?: string }) {
  const active = current ? categoryOf(current) : undefined;
  return (
    <nav className="doc-tabs" aria-label="Categories">
      <ul>
        {CATEGORIES.map((category) => (
          <li key={category.id}>
            <a href={categoryHome(tree, category)} aria-current={category === active ? 'page' : undefined}>
              <Icon name={category.icon} size={16} />
              {category.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
