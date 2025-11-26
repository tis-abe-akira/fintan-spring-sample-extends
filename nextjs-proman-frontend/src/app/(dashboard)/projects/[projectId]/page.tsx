'use client';

/**
 * プロジェクト詳細画面
 */

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useCodeStore, useInitializeCodes, useAuthStore } from '@/lib/stores';
import { getProject } from '@/lib/api';
import { handleApiError } from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/utils';
import { CODE_IDS } from '@/lib/types';
import type { Project } from '@/lib/types';

export default function ProjectDetailPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = Number(params.projectId);

  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const codes = useCodeStore((state) => state.codes);
  const getCodeLabel = useCodeStore((state) => state.getCodeLabel);
  const hasRole = useAuthStore((state) => state.hasRole);
  const { initialize } = useInitializeCodes();

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError('');

      try {
        await initialize();
        const projectData = await getProject(projectId);
        setProject(projectData);
      } catch (err) {
        const apiError = handleApiError(err);
        setError(apiError.message || 'プロジェクト情報の取得に失敗しました');
      } finally {
        setIsLoading(false);
      }
    };

    if (projectId) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const handleBack = () => {
    router.push('/projects');
  };

  const handleEdit = () => {
    router.push(`/projects/${projectId}/edit`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">読み込み中...</div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold text-gray-900">プロジェクト詳細</h1>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="p-3 bg-red-100 text-red-700 rounded font-bold">
            {error || 'プロジェクトが見つかりませんでした'}
          </div>
          <div className="mt-4">
            <button
              onClick={handleBack}
              className="px-6 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              戻る
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ページヘッダー */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900">プロジェクト詳細</h1>
      </div>

      {/* 詳細情報 */}
      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <div className="space-y-3">
          {/* プロジェクトID */}
          <div className="grid grid-cols-3 gap-4 py-3 border-b">
            <div className="font-bold text-gray-700">プロジェクトID</div>
            <div className="col-span-2 text-gray-900">{project.projectId}</div>
          </div>

          {/* プロジェクト名 */}
          <div className="grid grid-cols-3 gap-4 py-3 border-b">
            <div className="font-bold text-gray-700">プロジェクト名</div>
            <div className="col-span-2 text-gray-900">{project.projectName}</div>
          </div>

          {/* 事業部 */}
          <div className="grid grid-cols-3 gap-4 py-3 border-b">
            <div className="font-bold text-gray-700">事業部</div>
            <div className="col-span-2 text-gray-900">{project.divisionName || '-'}</div>
          </div>

          {/* 部門 */}
          <div className="grid grid-cols-3 gap-4 py-3 border-b">
            <div className="font-bold text-gray-700">部門</div>
            <div className="col-span-2 text-gray-900">{project.organizationName || '-'}</div>
          </div>

          {/* プロジェクト種別 */}
          <div className="grid grid-cols-3 gap-4 py-3 border-b">
            <div className="font-bold text-gray-700">プロジェクト種別</div>
            <div className="col-span-2 text-gray-900">
              {getCodeLabel(CODE_IDS.PROJECT_TYPE, project.projectType)}
            </div>
          </div>

          {/* プロジェクト分類 */}
          <div className="grid grid-cols-3 gap-4 py-3 border-b">
            <div className="font-bold text-gray-700">プロジェクト分類</div>
            <div className="col-span-2 text-gray-900">
              {getCodeLabel(CODE_IDS.PROJECT_CLASS, project.projectClass)}
            </div>
          </div>

          {/* 売上高 */}
          <div className="grid grid-cols-3 gap-4 py-3 border-b">
            <div className="font-bold text-gray-700">売上高(千円)</div>
            <div className="col-span-2 text-gray-900">{formatCurrency(project.sales)}</div>
          </div>

          {/* 顧客名 */}
          <div className="grid grid-cols-3 gap-4 py-3 border-b">
            <div className="font-bold text-gray-700">顧客名</div>
            <div className="col-span-2 text-gray-900">{project.clientName || '-'}</div>
          </div>

          {/* プロジェクトマネージャー */}
          <div className="grid grid-cols-3 gap-4 py-3 border-b">
            <div className="font-bold text-gray-700">プロジェクトマネージャー</div>
            <div className="col-span-2 text-gray-900">{project.projectManager}</div>
          </div>

          {/* プロジェクトリーダー */}
          <div className="grid grid-cols-3 gap-4 py-3 border-b">
            <div className="font-bold text-gray-700">プロジェクトリーダー</div>
            <div className="col-span-2 text-gray-900">{project.projectLeader}</div>
          </div>

          {/* 開始日 */}
          <div className="grid grid-cols-3 gap-4 py-3 border-b">
            <div className="font-bold text-gray-700">プロジェクト開始日</div>
            <div className="col-span-2 text-gray-900">{formatDate(project.projectStartDate)}</div>
          </div>

          {/* 終了日 */}
          <div className="grid grid-cols-3 gap-4 py-3 border-b">
            <div className="font-bold text-gray-700">プロジェクト終了日</div>
            <div className="col-span-2 text-gray-900">{formatDate(project.projectEndDate)}</div>
          </div>

          {/* 備考 */}
          <div className="grid grid-cols-3 gap-4 py-3 border-b">
            <div className="font-bold text-gray-700">備考</div>
            <div className="col-span-2 text-gray-900 whitespace-pre-wrap">
              {project.note || '-'}
            </div>
          </div>
        </div>

        {/* ボタン */}
        <div className="flex justify-center gap-4 pt-6">
          <button
            onClick={handleBack}
            className="px-6 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            戻る
          </button>
          {hasRole('PROJECT_MANAGER') && (
            <button
              onClick={handleEdit}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              編集
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
