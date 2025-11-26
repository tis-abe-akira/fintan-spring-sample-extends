/**
 * ファイルアップロード関連の型定義
 */

export interface ProjectUploadBeginResponse {
  transactionToken: string;
}

export interface ProjectUploadRequest {
  file: File;
}
