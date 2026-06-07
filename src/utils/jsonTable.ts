import type { TableCell } from '../types/table';
import { createCell } from './cellOperations';

export const valueToCellContent = (value: unknown) => {
  if (typeof value === 'string') {
    return value;
  }

  return JSON.stringify(value);
};

export const parseJsonTable = (text: string): TableCell[] => {
  const parsed: unknown = JSON.parse(text);

  if (!Array.isArray(parsed)) {
    throw new Error('请选择内容为 JSON 数组的文件');
  }

  return parsed.map((item) => createCell(valueToCellContent(item)));
};

export const cellsToJson = (cells: TableCell[]) =>
  JSON.stringify(
    cells.map((cell) => cell.content),
    null,
    2,
  );

export const downloadJson = (cells: TableCell[], fileName = 'protocol-table.json') => {
  const blob = new Blob([cellsToJson(cells)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
