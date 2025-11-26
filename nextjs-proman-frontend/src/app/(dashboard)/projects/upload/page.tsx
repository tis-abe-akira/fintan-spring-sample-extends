'use client';

/**
 * プロジェクト一括登録画面（CSVアップロード）
 */

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { beginUpload, uploadFile, handleApiError } from '@/lib/api';

export default function ProjectUploadPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setSuccess('');

    const file = e.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }

    // ファイルサイズチェック（512KB = 512000バイト）
    if (file.size > 512000) {
      setError('ファイルサイズが512KBを超えています。');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    // ファイル形式チェック（CSV）
    if (!file.name.endsWith('.csv')) {
      setError('CSVファイルを選択してください。');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('ファイルを選択してください。');
      return;
    }

    setIsUploading(true);
    setError('');
    setSuccess('');

    try {
      // トランザクショントークン取得
      const tokenResponse = await beginUpload();

      // ファイルアップロード
      await uploadFile(selectedFile, tokenResponse.transactionToken);

      setSuccess('アップロードが完了しました。');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.message || 'アップロードに失敗しました。');
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    return `${(bytes / 1024).toFixed(2)} KB`;
  };

  return (
    <div className="space-y-6">
      {/* ページヘッダー */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900">プロジェクト一括登録</h1>
        <p className="mt-2 text-sm text-gray-600">
          CSVファイルをアップロードしてプロジェクトを一括登録します。
        </p>
      </div>

      {/* アップロードフォーム */}
      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        {/* 成功メッセージ */}
        {success && (
          <div className="p-3 bg-green-100 text-green-700 rounded font-bold">
            {success}
          </div>
        )}

        {/* エラーメッセージ */}
        {error && (
          <div className="p-3 bg-red-100 text-red-700 rounded font-bold">
            {error}
          </div>
        )}

        {/* ファイル選択 */}
        <div>
          <label htmlFor="file" className="block text-sm font-bold text-gray-700 mb-2">
            CSVファイル<span className="text-red-600">*</span>
          </label>
          <input
            ref={fileInputRef}
            type="file"
            id="file"
            accept=".csv"
            onChange={handleFileChange}
            disabled={isUploading}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="mt-1 text-sm text-gray-500">
            512KB以下のCSVファイルを選択してください。
          </p>
        </div>

        {/* 選択ファイル情報 */}
        {selectedFile && (
          <div className="bg-gray-50 p-4 rounded-md">
            <h3 className="text-sm font-bold text-gray-700 mb-2">選択されたファイル</h3>
            <dl className="space-y-1">
              <div className="flex">
                <dt className="text-sm text-gray-600 w-24">ファイル名:</dt>
                <dd className="text-sm text-gray-900">{selectedFile.name}</dd>
              </div>
              <div className="flex">
                <dt className="text-sm text-gray-600 w-24">サイズ:</dt>
                <dd className="text-sm text-gray-900">{formatFileSize(selectedFile.size)}</dd>
              </div>
            </dl>
          </div>
        )}

        {/* ボタン */}
        <div className="flex justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={() => router.push('/')}
            disabled={isUploading}
            className="px-8 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={handleUpload}
            disabled={!selectedFile || isUploading}
            className="px-8 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? 'アップロード中...' : 'アップロード'}
          </button>
        </div>
      </div>

      {/* 注意事項 */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h3 className="text-sm font-bold text-yellow-800 mb-2">注意事項</h3>
        <ul className="list-disc list-inside text-sm text-yellow-700 space-y-1">
          <li>CSVファイルは512KB以下である必要があります。</li>
          <li>CSVファイルの形式が正しいことを確認してください。</li>
          <li>アップロード後、バッチ処理でプロジェクトが登録されます。</li>
        </ul>
      </div>
    </div>
  );
}
