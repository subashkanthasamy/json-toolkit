import { ValidationResult, JsonSyntaxError } from './types';
import { parse } from './parser';

export function validate(input: string): ValidationResult {
  try {
    parse(input);
    return { valid: true };
  } catch (e) {
    if (e instanceof JsonSyntaxError) {
      return { valid: false, error: { message: e.message, position: e.position } };
    }
    throw e;
  }
}
