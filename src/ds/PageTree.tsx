import type { Node } from 'fumadocs-core/page-tree';

function PageLink({ url, name, current }: { url: string; name: Node['name']; current: string }) {
  return (
    <a href={url} aria-current={url === current ? 'page' : undefined}>
      {name}
    </a>
  );
}

function Entry({ node, current }: { node: Node; current: string }) {
  if (node.type === 'separator') {
    return <li className="page-tree-sep">{node.name}</li>;
  }
  if (node.type === 'page') {
    return (
      <li>
        <PageLink url={node.url} name={node.name} current={current} />
      </li>
    );
  }
  return (
    <li>
      {node.index ? (
        <PageLink url={node.index.url} name={node.name} current={current} />
      ) : (
        <span className="page-tree-sep">{node.name}</span>
      )}
      {node.children.length > 0 ? (
        <ul>
          {node.children.map((child, index) => (
            <Entry key={`${child.type}-${index}`} node={child} current={current} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

// The pages of one category, as a tree: loose pages, then folders with their
// pages indented. Used by the sidebar and by the phone menu.
export function PageTree({ nodes, current }: { nodes: Node[]; current: string }) {
  return (
    <ul className="page-tree">
      {nodes.map((node, index) => (
        <Entry key={`${node.type}-${index}`} node={node} current={current} />
      ))}
    </ul>
  );
}
