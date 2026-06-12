import { useFormatter, IndentOption, NewlineOption } from './useFormatter';
import { StatusChip } from '../../components/StatusChip';
import { HighlightedEditor } from '../../components/HighlightedEditor';
import { FoldingViewer } from '../../components/FoldingViewer';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Toolbar } from '../../components/ui/Toolbar';
import { copyToClipboard, shareText } from '../../lib/clipboard';

const labeled: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)',
};

export function FormatterPage() {
  const {
    state, indentUnit, setInput, format, minify, validate, clear, toggleWordWrap,
    setIndentOption, setNewlineOption,
  } = useFormatter();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: 16, gap: 12 }}>
      <Toolbar>
        <Button variant="primary" onClick={format}>Format</Button>
        <Button onClick={minify}>Minify</Button>
        <Button onClick={validate}>Validate</Button>
        <Button onClick={clear}>Clear</Button>

        <label style={labeled}>
          Indent
          <select
            aria-label="Indent" className="select"
            value={state.indentOption}
            onChange={(e) => setIndentOption(e.target.value as IndentOption)}
          >
            <option value="two">2 Spaces</option>
            <option value="four">4 Spaces</option>
            <option value="tab">Tabs</option>
          </select>
        </label>

        <label style={labeled}>
          Line endings
          <select
            aria-label="Line endings" className="select"
            value={state.newlineOption}
            onChange={(e) => setNewlineOption(e.target.value as NewlineOption)}
          >
            <option value="lf">LF</option>
            <option value="crlf">CRLF</option>
          </select>
        </label>

        <label style={{ ...labeled, color: 'var(--text)' }}>
          <input type="checkbox" checked={state.wordWrap} onChange={toggleWordWrap} />
          Word wrap
        </label>

        <div style={{ marginLeft: 'auto' }}>
          <StatusChip result={state.validation} />
        </div>
      </Toolbar>

      <div style={{ display: 'flex', gap: 12, flex: 1, minHeight: 0 }}>
        <Card title="Input" fill style={{ flex: 1, minWidth: 0 }}>
          <HighlightedEditor
            ariaLabel="JSON input"
            value={state.input}
            onChange={setInput}
            indentUnit={indentUnit}
            wordWrap={state.wordWrap}
            placeholder='{ "paste": "your JSON here" }'
          />
        </Card>

        <Card
          title="Output"
          fill
          style={{ flex: 1, minWidth: 0 }}
          actions={
            <>
              <Button size="sm" onClick={() => copyToClipboard(state.output)} disabled={!state.output}>Copy</Button>
              <Button size="sm" onClick={() => shareText(state.output)} disabled={!state.output}>Share</Button>
            </>
          }
        >
          <FoldingViewer text={state.output} wordWrap={state.wordWrap} />
        </Card>
      </div>
    </div>
  );
}
