/**
 * ファイルダウンロード関連の型定義
 */

export interface ProjectDownloadBeginResponse {
  transactionToken: string;
  canDownload: boolean;
  status: string;
  requestDatetime: string | null;
}

export interface ProjectDownloadRequestResponse {
  message: string;
}

export interface ProjectDownloadStatusResponse {
  status: string;
  requestDatetime: string | null;
  createDatetime: string | null;
  fileReady: boolean;
}

export type DownloadStatus = '01' | '02' | '03' | '04' | '05';

export const DOWNLOAD_STATUS_LABELS: Record<DownloadStatus, string> = {
  '01': '未作成',
  '02': '処理中',
  '03': 'ダウンロード可能',
  '04': '有効期限切れ',
  '05': 'エラー',
};
