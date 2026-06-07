export interface TableCell {
  id: string;
  content: string;
}

export type InsertPosition = 'before' | 'after';

export interface NumberedCell extends TableCell {
  sequence: number;
}
