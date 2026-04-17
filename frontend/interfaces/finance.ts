// frontend/types/finance.ts

export interface FinanceItem {
  id: number;
  description: string;
  value: number;
  type: 'income' | 'outcome';
  date: string;
}