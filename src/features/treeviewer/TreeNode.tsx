import { JsonValue, stringifyValue } from '../../core/json';
import { copyToClipboard } from '../../lib/clipboard';
import { buildPath, valuePreview, subtreeMatches, PathSegment } from './treeUtils';

export interface TreeNodeProps {
  node: JsonValue;
  /** Object key (string) or array index (number); null for the root. */
  label: string | number | null;
  segments: PathSegment[];
  depth: number;
  expanded: Set<string>;
  query: string;
  onToggle: (pathKey: string) => void;
}

function colorFor(kind: JsonValue['kind']): string {
  switch (kind) {
    case 'string': return 'var(--ok-text)';
    case 'number': return 'var(--primary)';
    case 'boolean':
    case 'null': return 'var(--text-muted)';
    default: return 'var(--text)';
  }
}

const iconBtn: React.CSSProperties = {
  border: 'none', background: 'none', cursor: 'pointer',
  color: 'var(--text-muted)', fontSize: 11, padding: 0, width: 16,
};
const actionBtn: React.CSSProperties = {
  border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-muted)',
  borderRadius: 5, cursor: 'pointer', fontSize: 10, padding: '0 6px', marginLeft: 6,
};

export function TreeNode({ node, label, segments, depth, expanded, query, onToggle }: TreeNodeProps) {
  const pathKey = buildPath(segments);
  const isContainer = node.kind === 'array' || node.kind === 'object';
  const isRoot = depth === 0;
  const searching = query !== '';
  const isOpen = isRoot || searching || expanded.has(pathKey);

  const children: Array<{ key: string | number; value: JsonValue; seg: PathSegment }> =
    node.kind === 'object'
      ? node.entries.map((e) => ({ key: e.key, value: e.value, seg: e.key }))
      : node.kind === 'array'
        ? node.items.map((value, i) => ({ key: i, value, seg: i }))
        : [];

  const visibleChildren = searching
    ? children.filter((c) => subtreeMatches(c.value, typeof c.key === 'string' ? c.key : null, query))
    : children;

  return (
    <div data-tree-row style={{ paddingLeft: depth * 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '1px 0' }}>
        {isContainer ? (
          <button
            aria-label={`Toggle ${pathKey}`}
            aria-expanded={isOpen}
            onClick={() => onToggle(pathKey)}
            style={iconBtn}
          >
            {isOpen ? '▾' : '▸'}
          </button>
        ) : (
          <span style={{ width: 16 }} />
        )}

        {label !== null && (
          <span data-tree-key style={{ color: 'var(--text)' }}>
            {typeof label === 'number' ? (
              <span style={{ color: 'var(--text-muted)' }}>{label}</span>
            ) : (
              `${label}`
            )}
            :
          </span>
        )}

        {isContainer ? (
          <span style={{ color: 'var(--text-muted)' }}>
            {isOpen ? (node.kind === 'array' ? '[' : '{') : valuePreview(node)}
          </span>
        ) : (
          <span data-tree-value style={{ color: colorFor(node.kind) }}>
            {valuePreview(node)}
          </span>
        )}

        <button
          aria-label={`Copy path ${pathKey}`}
          onClick={() => copyToClipboard(pathKey)}
          style={actionBtn}
        >
          path
        </button>
        <button
          aria-label={`Copy value ${pathKey}`}
          onClick={() => copyToClipboard(stringifyValue(node, { indent: 2 }))}
          style={actionBtn}
        >
          value
        </button>
      </div>

      {isContainer && isOpen &&
        visibleChildren.map((c) => (
          <TreeNode
            key={typeof c.key === 'number' ? `#${c.key}` : c.key}
            node={c.value}
            label={c.key}
            segments={[...segments, c.seg]}
            depth={depth + 1}
            expanded={expanded}
            query={query}
            onToggle={onToggle}
          />
        ))}
    </div>
  );
}
