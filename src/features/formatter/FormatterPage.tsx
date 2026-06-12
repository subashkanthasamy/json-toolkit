import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload, ClipboardPaste, Wand2, Minimize2, CheckCircle2, Network, GitCompare, Download, Share2,
} from 'lucide-react';
import { useFormatter, IndentOption } from './useFormatter';
import { InsightsPanel } from './InsightsPanel';
import MonacoEditor from '../../components/MonacoEditor';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Toolbar } from '../../components/ui/Toolbar';
import { useTheme } from '../../theme/ThemeProvider';
import { shareText } from '../../lib/clipboard';
import { downloadText, readFileText, readClipboard } from '../../lib/file';

export function FormatterPage() {
  const { state, setInput, format, minify, validate, setIndentOption } = useFormatter();
  const { mode } = useTheme();
  const dark = mode !== 'light';
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const onUpload = async (file: File | undefined) => {
    if (file) setInput(await readFileText(file));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {/* page header */}
      <div style={{ padding: '14px 18px 0' }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>JSON Formatter</h1>
        <p style={{ margin: '2px 0 0', color: 'var(--text-muted)', fontSize: 13 }}>Format • Validate • Convert • Analyze</p>
      </div>

      {/* action bar */}
      <div style={{ padding: '12px 18px' }}>
        <Toolbar>
          <input
            ref={fileRef} type="file" accept=".json,application/json" hidden
            onChange={(e) => onUpload(e.target.files?.[0])}
          />
          <Button onClick={() => fileRef.current?.click()}><Upload size={15} /> Upload</Button>
          <Button onClick={async () => setInput(await readClipboard())}><ClipboardPaste size={15} /> Paste</Button>
          <Button variant="primary" onClick={format}><Wand2 size={15} /> Format</Button>
          <Button onClick={minify}><Minimize2 size={15} /> Minify</Button>
          <Button onClick={validate}><CheckCircle2 size={15} /> Validate</Button>
          <Button onClick={() => navigate('/tree')}><Network size={15} /> Tree View</Button>
          <Button onClick={() => navigate('/compare')}><GitCompare size={15} /> Compare</Button>
          <Button onClick={() => downloadText('data.json', state.output || state.input)}><Download size={15} /> Download</Button>
          <Button onClick={() => shareText(state.output || state.input)}><Share2 size={15} /> Share</Button>
          <select
            aria-label="Indent" className="select" style={{ marginLeft: 'auto' }}
            value={state.indentOption} onChange={(e) => setIndentOption(e.target.value as IndentOption)}
          >
            <option value="two">2 Spaces</option>
            <option value="four">4 Spaces</option>
            <option value="tab">Tabs</option>
          </select>
        </Toolbar>
      </div>

      {/* editors + insights */}
      <div style={{ display: 'flex', gap: 12, flex: 1, minHeight: 0, padding: '0 18px 18px' }}>
        <div style={{ display: 'flex', gap: 12, flex: 1, minWidth: 0 }}>
          <Card title="Input JSON" fill style={{ flex: 1, minWidth: 0 }}>
            <MonacoEditor ariaLabel="JSON input" value={state.input} onChange={setInput} dark={dark} />
          </Card>
          <Card title="Output JSON" fill style={{ flex: 1, minWidth: 0 }}>
            <MonacoEditor ariaLabel="Formatted output" value={state.output} readOnly dark={dark} />
          </Card>
        </div>
        <InsightsPanel text={state.input} />
      </div>
    </div>
  );
}
