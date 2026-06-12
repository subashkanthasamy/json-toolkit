import { useState, useCallback } from 'react';
import { prettyPrint, minify, validate, ValidationResult, JsonSyntaxError } from '../../core/json';
import { useDocumentStore } from '../../store/documentStore';

export type IndentOption = 'two' | 'four' | 'tab';
export type NewlineOption = 'lf' | 'crlf';

const INDENT_UNIT: Record<IndentOption, string> = {
  two: '  ',
  four: '    ',
  tab: '\t',
};
const NEWLINE: Record<NewlineOption, string> = {
  lf: '\n',
  crlf: '\r\n',
};

/** Output/validation/display state owned by the formatter (input lives in the shared store). */
interface FormatterLocalState {
  output: string;
  validation: ValidationResult | null;
  wordWrap: boolean;
  indentOption: IndentOption;
  newlineOption: NewlineOption;
}

const initialLocal: FormatterLocalState = {
  output: '',
  validation: null,
  wordWrap: true,
  indentOption: 'two',
  newlineOption: 'lf',
};

export interface FormatterState extends FormatterLocalState {
  input: string;
}

export function useFormatter() {
  const input = useDocumentStore((s) => s.text);
  const setText = useDocumentStore((s) => s.setText);
  const [local, setLocal] = useState<FormatterLocalState>(initialLocal);

  const setInput = useCallback((value: string) => setText(value), [setText]);

  const runTransform = useCallback(
    (fn: (input: string, s: FormatterLocalState) => string) => {
      setLocal((s) => {
        if (input.trim() === '') {
          return { ...s, output: '', validation: null };
        }
        try {
          return { ...s, output: fn(input, s), validation: { valid: true } };
        } catch (e) {
          if (e instanceof JsonSyntaxError) {
            return {
              ...s,
              output: '',
              validation: { valid: false, error: { message: e.message, position: e.position } },
            };
          }
          throw e;
        }
      });
    },
    [input],
  );

  const format = useCallback(
    () =>
      runTransform((text, s) =>
        prettyPrint(text, { indent: INDENT_UNIT[s.indentOption], newline: NEWLINE[s.newlineOption] }),
      ),
    [runTransform],
  );
  const minifyAction = useCallback(() => runTransform((text) => minify(text)), [runTransform]);

  const validateAction = useCallback(() => {
    setLocal((s) => ({
      ...s,
      output: '',
      validation: input.trim() === '' ? null : validate(input),
    }));
  }, [input]);

  const clear = useCallback(() => {
    setText('');
    setLocal(initialLocal);
  }, [setText]);
  const toggleWordWrap = useCallback(() => setLocal((s) => ({ ...s, wordWrap: !s.wordWrap })), []);
  const setIndentOption = useCallback(
    (indentOption: IndentOption) => setLocal((s) => ({ ...s, indentOption })),
    [],
  );
  const setNewlineOption = useCallback(
    (newlineOption: NewlineOption) => setLocal((s) => ({ ...s, newlineOption })),
    [],
  );

  const state: FormatterState = { input, ...local };

  return {
    state,
    indentUnit: INDENT_UNIT[local.indentOption],
    setInput,
    format,
    minify: minifyAction,
    validate: validateAction,
    clear,
    toggleWordWrap,
    setIndentOption,
    setNewlineOption,
  };
}
