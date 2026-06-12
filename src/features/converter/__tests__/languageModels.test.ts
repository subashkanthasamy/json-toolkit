import { describe, it, expect } from 'vitest';
import { toKotlin, toJava, toDart, toSwift, toCsharp } from '../languageModels';
import { tryParse, JsonValue } from '../../../core/json';

function ast(json: string): JsonValue {
  const r = tryParse(json);
  if (!r.ok) throw new Error('bad fixture');
  return r.value;
}

const SAMPLE = '{"id":1,"name":"Ada","active":true,"score":9.5,"tags":["x"],"address":{"city":"London"}}';

describe('language model generators', () => {
  it('Kotlin: data class with inferred types + nested class', () => {
    const out = toKotlin(ast(SAMPLE));
    expect(out).toContain('data class Root(');
    expect(out).toContain('val id: Int');
    expect(out).toContain('val score: Double');
    expect(out).toContain('val active: Boolean');
    expect(out).toContain('val tags: List<String>');
    expect(out).toContain('val address: Address');
    expect(out).toContain('data class Address(');
    expect(out).toContain('val city: String');
  });

  it('Java: public-field POJOs', () => {
    const out = toJava(ast(SAMPLE));
    expect(out).toContain('public class Root {');
    expect(out).toContain('public int id;');
    expect(out).toContain('public List<String> tags;');
    expect(out).toContain('public Address address;');
  });

  it('Dart: fields + constructor', () => {
    const out = toDart(ast(SAMPLE));
    expect(out).toContain('class Root {');
    expect(out).toContain('final int id;');
    expect(out).toContain('Root({required this.id');
  });

  it('Swift: Codable struct', () => {
    const out = toSwift(ast(SAMPLE));
    expect(out).toContain('struct Root: Codable {');
    expect(out).toContain('let id: Int');
    expect(out).toContain('let tags: [String]');
  });

  it('C#: properties with PascalCase names', () => {
    const out = toCsharp(ast(SAMPLE));
    expect(out).toContain('public class Root');
    expect(out).toContain('public int Id { get; set; }');
    expect(out).toContain('public List<string> Tags { get; set; }');
    expect(out).toContain('public Address Address { get; set; }');
  });

  it('array root infers an element class (singularized)', () => {
    const out = toKotlin(ast('[{"a":1},{"a":2,"b":"x"}]'), 'Users');
    // merged keys from both items
    expect(out).toContain('data class User(');
    expect(out).toContain('val a: Int');
    expect(out).toContain('val b: String');
  });
});
