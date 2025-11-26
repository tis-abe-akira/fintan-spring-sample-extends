'use client';

/**
 * ユーザー別従事プロジェクト一覧ダウンロード画面
 */

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  beginDownload,
  requestDownload,
  checkDownloadStatus,
  downloadFile,
  saveBlobAsFile,
  handleApiError,
} from '@/lib/api';
import { DOWNLOAD_STATUS_LABELS, type DownloadStatus } from '@/lib/types';

export default function ProjectDownloadPage() {
  const router = useRouter();
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const [transactionToken, setTransactionToken] = useState('');
  const [canDownload, setCanDownload] = useState(false);
  const [status, setStatus] = useState<string>('');
  const [requestDatetime, setRequestDatetime] = useState<string | null>(null);
  const [createDatetime, setCreateDatetime] = useState<string | null>(null);
  const [fileReady, setFileReady] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // 初期データ読み込み
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await beginDownload();
        setTransactionToken(response.transactionToken);
        setCanDownload(response.canDownload);
        setStatus(response.status);
        setRequestDatetime(response.requestDatetime);
      } catch (err) {
        const apiError = handleApiError(err);
        setError(apiError.message || 'データの取得に失敗しました');
      }
    };

    loadData();
  }, []);

  // ポーリング開始
  const startPolling = () => {
    setIsPolling(true);
    pollStatus();
    pollingIntervalRef.current = setInterval(pollStatus, 5000); // 5秒間隔
  };

  // ポーリング停止
  const stopPolling = () => {
    setIsPolling(false);
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  };

  // ステータス確認
  const pollStatus = async () => {
    try {
      const response = await checkDownloadStatus();
      setStatus(response.status);
      setRequestDatetime(response.requestDatetime);
      setCreateDatetime(response.createDatetime);
      setFileReady(response.fileReady);

      // ファイル準備完了またはエラー時はポーリング停止
      if (response.fileReady || response.status === '05') {
        stopPolling();
      }
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.message || 'ステータス確認に失敗しました');
      stopPolling();
    }
  };

  // ダウンロード要求
  const handleRequest = async () => {
    setIsRequesting(true);
    setError('');
    setSuccess('');

    try {
      const response = await requestDownload(transactionToken);
      setSuccess(response.message);

      // ポーリング開始
      startPolling();
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.message || 'ダウンロード要求に失敗しました');
    } finally {
      setIsRequesting(false);
    }
  };

  // ファイルダウンロード
  const handleDownload = async () => {
    setError('');

    try {
      const blob = await downloadFile();
      const filename = createDatetime
        ? `ユーザ別従事プロジェクト_${createDatetime.replace(/[:\-]/g, '').replace('T', '')}.csv`
        : 'ユーザ別従事プロジェクト.csv';
      saveBlobAsFile(blob, filename);
      setSuccess('ダウンロードが完了しました。');
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.message || 'ダウンロードに失敗しました');
    }
  };

  // クリーンアップ
  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, []);

  const getStatusLabel = (statusCode: string): string => {
    return DOWNLOAD_STATUS_LABELS[statusCode as DownloadStatus] || statusCode;
  };

  const formatDateTime = (datetime: string | null): string => {
    if (!datetime) return '-';
    return new Date(datetime).toLocaleString('ja-JP');
  };

  return (
    <div className="space-y-6">
      {/* ページヘッダー */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900">
          ユーザー別従事プロジェクト一覧ダウンロード
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          ログインユーザーが従事しているプロジェクトの一覧をCSVファイルでダウンロードします。
        </p>
      </div>

      {/* ダウンロードフォーム */}
      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        {/* 成功メッセージ */}
        {success && (
          <div className="p-3 bg-green-100 text-green-700 rounded font-bold">{success}</div>
        )}

        {/* エラーメッセージ */}
        {error && <div className="p-3 bg-red-100 text-red-700 rounded font-bold">{error}</div>}

        {/* ステータス情報 */}
        <div className="bg-gray-50 p-4 rounded-md">
          <h3 className="text-sm font-bold text-gray-700 mb-3">ファイル生成状況</h3>
          <dl className="space-y-2">
            <div className="flex">
              <dt className="text-sm text-gray-600 w-32">ステータス:</dt>
              <dd className="text-sm text-gray-900 font-bold">{getStatusLabel(status)}</dd>
            </div>
            {requestDatetime && (
              <div className="flex">
                <dt className="text-sm text-gray-600 w-32">要求日時:</dt>
                <dd className="text-sm text-gray-900">{formatDateTime(requestDatetime)}</dd>
              </div>
            )}
            {createDatetime && (
              <div className="flex">
                <dt className="text-sm text-gray-600 w-32">作成日時:</dt>
                <dd className="text-sm text-gray-900">{formatDateTime(createDatetime)}</dd>
              </div>
            )}
          </dl>

          {isPolling && (
            <div className="mt-3 flex items-center text-sm text-blue-600">
              <svg
                className="animate-spin h-4 w-4 mr-2"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              ファイル生成中... （5秒ごとにステータスを確認しています）
            </div>
          )}
        </div>

        {/* ボタン */}
        <div className="flex justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={() => router.push('/')}
            disabled={isRequesting || isPolling}
            className="px-8 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            戻る
          </button>

          {/* ダウンロード要求ボタン */}
          {!fileReady && (
            <button
              type="button"
              onClick={handleRequest}
              disabled={!canDownload || isRequesting || isPolling}
              className="px-8 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isRequesting ? 'リクエスト中...' : 'ファイル生成要求'}
            </button>
          )}

          {/* ダウンロードボタン */}
          {fileReady && (
            <button
              type="button"
              onClick={handleDownload}
              className="px-8 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            >
              ダウンロード
            </button>
          )}
        </div>
      </div>

      {/* 注意事項 */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h3 className="text-sm font-bold text-yellow-800 mb-2">注意事項</h3>
        <ul className="list-disc list-inside text-sm text-yellow-700 space-y-1">
          <li>ファイル生成要求を行うと、バッチ処理でCSVファイルが非同期に生成されます。</li>
          <li>ファイル生成中は5秒ごとに自動でステータスを確認します。</li>
          <li>ダウンロード可能になると、ダウンロードボタンが表示されます。</li>
          <li>生成されたファイルには有効期限があります。期限切れの場合は再度生成要求してください。</li>
        </ul>
      </div>
    </div>
  );
}
