/**
 * 共通型定義
 */

export interface ApiError {
  status: number;
  message: string;
  errors?: FieldError[];
}

export interface FieldError {
  field: string;
  message: string;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface SortParams {
  sortKey?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface TransactionToken {
  transactionToken: string;
}
