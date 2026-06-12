import { useTreeViewer } from './useTreeViewer';
import { TreeNode } from './TreeNode';
import { HighlightedEditor } from '../../components/HighlightedEditor';
import { StatusChip } from '../../components/StatusChip';
import { Network } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Toolbar } from '../../components/ui/Toolbar';
import { PageHeader } from '../../components/ui/PageHeader';

export function TreeViewerPage() {
  const {
    input, setInput, query, setQuery, expanded, toggle, expandAll, collapseAll, parsed, nodeCount,
  } = useTreeViewer();

  const chipResult =
    parsed === null ? null : parsed.ok ? ({ valid: true } as const) : ({ valid: false, error: parsed.error } as const);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: 16, gap: 12 }}>
      <PageHeader title="Tree Viewer" subtitle="Explore • Search • Copy paths" icon={Network} />
      <Toolbar>
        <input
          aria-label="Search nodes" className="input"
          placeholder="Search keys & values…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ minWidth: 220 }}
        />
        <Button onClick={expandAll}>Expand all</Button>
        <Button onClick={collapseAll}>Collapse all</Button>
        <span data-node-count style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          {nodeCount} {nodeCount === 1 ? 'node' : 'nodes'}
        </span>
        <div style={{ marginLeft: 'auto' }}>
          <StatusChip result={chipResult} />
        </div>
      </Toolbar>

      <div style={{ display: 'flex', gap: 12, flex: 1, minHeight: 0 }}>
        <Card title="JSON" fill style={{ flex: 1, minWidth: 0 }}>
          <HighlightedEditor
            ariaLabel="JSON input"
            value={input}
            onChange={setInput}
            indentUnit="  "
            wordWrap
            placeholder='{ "paste": "your JSON here" }'
          />
        </Card>

        <Card title="Tree" fill style={{ flex: 1, minWidth: 0 }}>
          <div
            aria-label="JSON tree"
            style={{
              flex: 1, minWidth: 0, minHeight: 0, overflow: 'auto', padding: 10,
              fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.6,
            }}
          >
            {parsed && parsed.ok ? (
              <TreeNode
                node={parsed.value}
                label={null}
                segments={[]}
                depth={0}
                expanded={expanded}
                query={query}
                onToggle={toggle}
              />
            ) : (
              <span style={{ color: 'var(--text-muted)' }}>
                {parsed === null ? 'Paste JSON to view its tree.' : 'Invalid JSON — see status above.'}
              </span>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
