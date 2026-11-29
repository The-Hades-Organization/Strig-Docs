import type { Root } from 'fumadocs-core/page-tree';
import { categoryHome, categoryOf, folderOf } from '../lib/categories';

// Category, then the folder when the page is inside one, above the title.
export function DocCrumbs({ tree, current }: { tree: Root; current: string }) {
  const category = categoryOf(current);
  if (!category) return null;
  const folder = folderOf(tree, current);
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        <li>
          <a href={categoryHome(tree, category)}>{category.title}</a>
        </li>
        {folder ? (
          <li>
            <a href={folder.url}>{folder.name}</a>
          </li>
        ) : null}
      </ol>
    </nav>
  );
}
