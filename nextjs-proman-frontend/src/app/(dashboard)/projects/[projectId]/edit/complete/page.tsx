'use client';

/**
 * プロジェクト更新完了画面
 */

import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

export default function ProjectUpdateCompletePage() {
  const router = useRouter();
  const params = useParams();
  const projectId = Number(params.projectId);

  const handleBackToDetail = () => {
    router.push(`/projects/${projectId}`);
  };

  const handleBackToList = () => {
    router.push('/projects');
  };

  return (
    <div className="space-y-6">
      {/* ページヘッダー */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900">プロジェクト更新完了</h1>
      </div>

      {/* 完了メッセージ */}
      <div className="bg-white rounded-lg shadow p-12">
        <div className="text-center space-y-6">
          <div className="flex justify-center">
            <svg
              className="w-24 h-24 text-green-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>

          <h2 className="text-2xl font-bold text-gray-900">プロジェクトを更新しました。</h2>

          <div className="pt-6 flex justify-center gap-4">
            <button
              onClick={handleBackToDetail}
              className="px-8 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              詳細画面に戻る
            </button>
            <button
              onClick={handleBackToList}
              className="px-8 py-3 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              検索画面に戻る
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
