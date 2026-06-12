import { JsonValue, JsonError, JsonSyntaxError } from './types';
import { parse } from './parser';

export type ParseResult =
  | { ok: true; value: JsonValue }
  | { ok: false; error: JsonError };

/** Non-throwing parse — returns the AST or a positioned error. */
export function tryParse(input: string): ParseResult {
  try {
    return { ok: true, value: parse(input) };
  } catch (e) {
    if (e instanceof JsonSyntaxError) {
      return { ok: false, error: { message: e.message, position: e.position } };
    }
    throw e;
  }
}
