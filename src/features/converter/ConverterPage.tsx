import { useMemo, useState } from 'react';
import { Repeat, ArrowLeftRight, Download, FilePlus2 } from 'lucide-react';
import { convert, CONVERT_MODES, ConvertMode, inverseMode } from './convert';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Toolbar } from '../../components/ui/Toolbar';
import { PageHeader } from '../../components/ui/PageHeader';
import MonacoEditor from '../../components/MonacoEditor';
import { useTheme } from '../../theme/ThemeProvider';
import { copyToClipboard } from '../../lib/clipboard';
import { downloadText } from '../../lib/file';

const GROUPS = ['Data formats', 'Code models', 'To JSON'] as const;
const SAMPLE: Record<string, string> = {
  JSON: '{\n  "id": 1,\n  "name": "Ada",\n  "active": true,\n  "tags": ["dev", "admin"],\n  "address": { "city": "London" }\n}',
  CSV: 'id,name,active\n1,Ada,true\n2,Lin,false',
  XML: '<root>\n  <item>1</item>\n  <item>2</item>\n</root>',
  YAML: 'id: 1\nname: Ada\ntags:\n  - dev\n  - admin',
};

export function ConverterPage() {
  const [mode, setMode] = useState<ConvertMode>('json-yaml');
  const [input, setInput] = useState('');
  const { mode: themeMode } = useTheme();
  const dark = themeMode !== 'light';

  const info = CONVERT_MODES.find((m) => m.id === mode)!;
  const result = useMemo(() => convert(mode, input), [mode, input]);
  const output = result.ok ? result.output : '';
  const inverse = inverseMode(mode);

  const swap = () => {
    if (!inverse) return;
    setInput(output);
    setMode(inverse);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: 16, gap: 12 }}>
      <PageHeader title="Converters" subtitle="JSON ↔ YAML · CSV · XML · Schema · TypeScript · Kotlin · Java · Dart · Swift · C#" icon={Repeat} />

      <Toolbar>
        <select aria-label="Conversion mode" className="select" value={mode} onChange={(e) => setMode(e.target.value as ConvertMode)}>
          {GROUPS.map((g) => (
            <optgroup key={g} label={g}>
              {CONVERT_MODES.filter((m) => m.group === g).map((m) => (
                <option key={m.id} value={m.id}>{m.label}</option>
              ))}
            </optgroup>
          ))}
        </select>
        <Button onClick={swap} disabled={!inverse} title={inverse ? 'Swap direction' : 'No reverse for this mode'}>
          <ArrowLeftRight size={15} /> Swap
        </Button>
        <Button onClick={() => setInput(SAMPLE[info.inputLabel] ?? SAMPLE.JSON)}><FilePlus2 size={15} /> Sample</Button>
        <Button onClick={() => setInput('')}>Clear</Button>
        {!result.ok && <span role="status" style={{ color: 'var(--err-text)', fontSize: 13 }}>{result.error}</span>}
      </Toolbar>

      <div style={{ display: 'flex', gap: 12, flex: 1, minHeight: 0 }}>
        <Card title={info.inputLabel} fill style={{ flex: 1, minWidth: 0 }}>
          <MonacoEditor ariaLabel="Converter input" value={input} onChange={setInput} language={info.inputLang} dark={dark} />
        </Card>
        <Card
          title="Result" fill style={{ flex: 1, minWidth: 0 }}
          actions={
            <>
              <Button size="sm" disabled={!output} onClick={() => downloadText(`output.${info.ext}`, output, 'text/plain')}><Download size={13} /> Download</Button>
              <Button size="sm" disabled={!output} onClick={() => copyToClipboard(output)}>Copy</Button>
            </>
          }
        >
          <MonacoEditor ariaLabel="Converter output" value={output} readOnly language={info.outputLang} dark={dark} />
        </Card>
      </div>
    </div>
  );
}
