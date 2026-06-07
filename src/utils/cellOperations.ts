import type { InsertPosition, NumberedCell, TableCell } from '../types/table';

const clampInsertionIndex = (index: number, length: number) => {
  if (!Number.isFinite(index)) {
    return length;
  }

  return Math.max(0, Math.min(index, length));
};

export const createCell = (content = ''): TableCell => ({
  id: crypto.randomUUID(),
  content,
});

export const withSequenceLabels = (cells: TableCell[]): NumberedCell[] =>
  cells.map((cell, index) => ({
    ...cell,
    sequence: index + 1,
  }));

export const insertCell = (
  cells: TableCell[],
  targetIndex: number,
  position: InsertPosition,
  cell: TableCell = createCell(),
) => {
  const insertionIndex =
    position === 'before'
      ? clampInsertionIndex(targetIndex, cells.length)
      : clampInsertionIndex(targetIndex + 1, cells.length);

  return [...cells.slice(0, insertionIndex), cell, ...cells.slice(insertionIndex)];
};

export const moveCellToSequence = (
  cells: TableCell[],
  fromIndex: number,
  targetSequence: number,
) => {
  if (fromIndex < 0 || fromIndex >= cells.length) {
    throw new RangeError('要移动的格子不存在');
  }

  if (!Number.isInteger(targetSequence) || targetSequence < 1 || targetSequence > cells.length) {
    throw new RangeError(`请输入 1 到 ${cells.length} 之间的序号`);
  }

  const nextCells = [...cells];
  const [movingCell] = nextCells.splice(fromIndex, 1);
  nextCells.splice(targetSequence - 1, 0, movingCell);

  return nextCells;
};

export const updateCellContent = (cells: TableCell[], id: string, content: string) =>
  cells.map((cell) => (cell.id === id ? { ...cell, content } : cell));
