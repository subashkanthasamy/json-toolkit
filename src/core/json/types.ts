/** 1-based line and column; 0-based byte offset into the input string. */
export interface Position {
  line: number;
  column: number;
  offset: number;
}

export interface JsonError {
  message: string;
  position: Position;
}

/** Thrown by the lexer/parser; carries a position for error reporting. */
export class JsonSyntaxError extends Error {
  position: Position;
  constructor(message: string, position: Position) {
    super(message);
    this.name = 'JsonSyntaxError';
    this.position = position;
  }
}

export type JsonValue =
  | { kind: 'string'; value: string }
  | { kind: 'number'; value: number; raw: string }
  | { kind: 'boolean'; value: boolean }
  | { kind: 'null' }
  | { kind: 'array'; items: JsonValue[] }
  | { kind: 'object'; entries: Array<{ key: string; value: JsonValue }> };

export type ValidationResult =
  | { valid: true }
  | { valid: false; error: JsonError };
