'use client';

/**
 * プロジェクト登録完了画面
 */

import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function ProjectCreateCompletePage() {
  const router = useRouter();

  const handleBackToList = () => {
    router.push('/projects');
  };

  return (
    <div className="space-y-6">
      {/* ページヘッダー */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900">プロジェクト登録完了</h1>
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

          <h2 className="text-2xl font-bold text-gray-900">プロジェクトを登録しました。</h2>

          <div className="pt-6">
            <button
              onClick={handleBackToList}
              className="px-8 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              プロジェクト一覧に戻る
            </button>
          </div>

          <div className="pt-4">
            <Link
              href="/projects/create"
              className="text-blue-600 hover:text-blue-800 hover:underline"
            >
              続けて登録する
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
