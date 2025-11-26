/**
 * フォーマット関連ユーティリティ
 */

import { format, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';

/**
 * 日付フォーマット（yyyy/MM/dd）
 */
export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return '';
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'yyyy/MM/dd', { locale: ja });
  } catch (error) {
    return '';
  }
}

/**
 * 日時フォーマット（yyyy/MM/dd HH:mm:ss）
 */
export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return '';
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'yyyy/MM/dd HH:mm:ss', { locale: ja });
  } catch (error) {
    return '';
  }
}

/**
 * 金額フォーマット（カンマ区切り）
 */
export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return '';
  return new Intl.NumberFormat('ja-JP').format(value);
}

/**
 * 入力日付を API 用フォーマットに変換（yyyy-MM-dd）
 */
export function formatDateForApi(date: string | Date | null | undefined): string {
  if (!date) return '';
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'yyyy-MM-dd');
  } catch (error) {
    return '';
  }
}
