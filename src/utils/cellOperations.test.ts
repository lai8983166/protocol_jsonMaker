import { describe, expect, it } from 'vitest';
import { insertCell, moveCellToSequence, withSequenceLabels } from './cellOperations';
import type { TableCell } from '../types/table';

const cells: TableCell[] = [
  { id: 'a', content: 'A' },
  { id: 'b', content: 'B' },
  { id: 'c', content: 'C' },
];

describe('cellOperations', () => {
  it('inserts a cell before the target index', () => {
    const result = insertCell(cells, 1, 'before', { id: 'x', content: 'X' });

    expect(result.map((cell) => cell.id)).toEqual(['a', 'x', 'b', 'c']);
  });

  it('inserts a cell after the target index', () => {
    const result = insertCell(cells, 1, 'after', { id: 'x', content: 'X' });

    expect(result.map((cell) => cell.id)).toEqual(['a', 'b', 'x', 'c']);
  });

  it('moves a cell to a one-based sequence', () => {
    const result = moveCellToSequence(cells, 0, 3);

    expect(result.map((cell) => cell.id)).toEqual(['b', 'c', 'a']);
  });

  it('rejects an invalid target sequence', () => {
    expect(() => moveCellToSequence(cells, 0, 4)).toThrow('请输入 1 到 3 之间的序号');
  });

  it('derives sequence labels from array order', () => {
    expect(withSequenceLabels(cells).map((cell) => cell.sequence)).toEqual([1, 2, 3]);
  });
});
