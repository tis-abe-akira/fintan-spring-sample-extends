/**
 * ファイルアップロードAPI
 */

import { apiClient } from './client';
import type { ProjectUploadBeginResponse } from '../types';

/**
 * アップロード開始（トークン取得）
 */
export async function beginUpload(): Promise<ProjectUploadBeginResponse> {
  const response = await apiClient.get<ProjectUploadBeginResponse>('/api/projects/upload/begin');
  return response.data;
}

/**
 * ファイルアップロード
 */
export async function uploadFile(file: File, transactionToken: string): Promise<void> {
  const formData = new FormData();
  formData.append('file', file);

  await apiClient.post('/api/projects/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      'X-Transaction-Token': transactionToken,
    },
  });
}
