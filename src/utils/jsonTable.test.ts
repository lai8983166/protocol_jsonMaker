import { describe, expect, it } from 'vitest';
import { cellsToJson, parseJsonTable, valueToCellContent } from './jsonTable';

describe('jsonTable', () => {
  it('parses a JSON array into cells', () => {
    const result = parseJsonTable('["内容一", {"name":"内容二"}, 3]');

    expect(result.map((cell) => cell.content)).toEqual(['内容一', '{"name":"内容二"}', '3']);
  });

  it('rejects non-array JSON', () => {
    expect(() => parseJsonTable('{"items":[]}')).toThrow('请选择内容为 JSON 数组的文件');
  });

  it('exports cell content only', () => {
    expect(cellsToJson([{ id: 'a', content: '内容一' }])).toBe('[\n  "内容一"\n]');
  });

  it('keeps strings and serializes other JSON values', () => {
    expect(valueToCellContent('abc')).toBe('abc');
    expect(valueToCellContent({ ok: true })).toBe('{"ok":true}');
  });
});
