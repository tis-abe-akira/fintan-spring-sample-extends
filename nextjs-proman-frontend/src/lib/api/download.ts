/**
 * ファイルダウンロードAPI
 */

import { apiClient } from './client';
import type {
  ProjectDownloadBeginResponse,
  ProjectDownloadRequestResponse,
  ProjectDownloadStatusResponse,
} from '../types';

/**
 * ダウンロード開始（トークン取得と状態確認）
 */
export async function beginDownload(): Promise<ProjectDownloadBeginResponse> {
  const response = await apiClient.get<ProjectDownloadBeginResponse>(
    '/api/projects/download/begin'
  );
  return response.data;
}

/**
 * ダウンロード要求登録
 */
export async function requestDownload(transactionToken: string): Promise<ProjectDownloadRequestResponse> {
  const response = await apiClient.post<ProjectDownloadRequestResponse>(
    '/api/projects/download/request',
    {},
    {
      headers: {
        'X-Transaction-Token': transactionToken,
      },
    }
  );
  return response.data;
}

/**
 * 処理状況確認（ポーリング用）
 */
export async function checkDownloadStatus(): Promise<ProjectDownloadStatusResponse> {
  const response = await apiClient.get<ProjectDownloadStatusResponse>(
    '/api/projects/download/status'
  );
  return response.data;
}

/**
 * ファイルダウンロード
 */
export async function downloadFile(): Promise<Blob> {
  const response = await apiClient.get('/api/projects/download/file', {
    responseType: 'blob',
  });
  return response.data;
}

/**
 * ダウンロードヘルパー: Blobをファイルとして保存
 */
export function saveBlobAsFile(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
