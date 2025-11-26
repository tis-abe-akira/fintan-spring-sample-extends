'use client';

/**
 * プロジェクト更新確認画面
 */

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useCodeStore, useInitializeCodes } from '@/lib/stores';
import { updateProject } from '@/lib/api';
import { handleApiError } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { CODE_IDS } from '@/lib/types';
import type { ProjectUpdateFormData } from '@/lib/validation/projectUpdateSchema';
import type { ProjectUpdateRequest } from '@/lib/types';

export default function ProjectUpdateConfirmPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = Number(params.projectId);

  const [formData, setFormData] = useState<ProjectUpdateFormData | null>(null);
  const [transactionToken, setTransactionToken] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showReloadButton, setShowReloadButton] = useState(false);

  const codes = useCodeStore((state) => state.codes);
  const getCodeLabel = useCodeStore((state) => state.getCodeLabel);
  const { initialize } = useInitializeCodes();

  useEffect(() => {
    // sessionStorageからデータ取得
    const savedData = sessionStorage.getItem('projectUpdateData');
    const savedToken = sessionStorage.getItem('projectUpdateToken');

    if (!savedData || !savedToken) {
      router.push(`/projects/${projectId}/edit`);
      return;
    }

    setFormData(JSON.parse(savedData));
    setTransactionToken(savedToken);
    initialize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const handleBack = () => {
    router.push(`/projects/${projectId}/edit`);
  };

  const handleReload = () => {
    // sessionStorageをクリアして編集画面に戻り、最新データを再取得
    sessionStorage.removeItem('projectUpdateData');
    sessionStorage.removeItem('projectUpdateToken');
    router.push(`/projects/${projectId}/edit`);
  };

  const handleSubmit = async () => {
    if (!formData || !transactionToken) return;

    setError('');
    setIsSubmitting(true);
    setShowReloadButton(false);

    try {
      const request: ProjectUpdateRequest = {
        projectId: formData.projectId,
        projectName: formData.projectName,
        projectType: formData.projectType,
        projectClass: formData.projectClass,
        projectStartDate: formData.projectStartDate,
        projectEndDate: formData.projectEndDate,
        clientId: Number(formData.clientId),
        projectManager: formData.projectManager,
        projectLeader: formData.projectLeader,
        note: formData.note || undefined,
        sales: formData.sales && formData.sales !== '' ? Number(formData.sales) : undefined,
        organizationId: Number(formData.organizationId),
        versionNo: formData.versionNo,
      };

      await updateProject(projectId, request, transactionToken);

      // sessionStorageをクリア
      sessionStorage.removeItem('projectUpdateData');
      sessionStorage.removeItem('projectUpdateToken');

      // 完了画面へ遷移
      router.push(`/projects/${projectId}/edit/complete`);
    } catch (err) {
      const apiError = handleApiError(err);

      // 409 Conflict: 楽観的ロック競合の特別な処理
      if (apiError.status === 409) {
        setError(
          '他のユーザーがこのプロジェクトを更新しました。\n' +
          '最新のデータを再読み込みしてください。'
        );
        setShowReloadButton(true);
      } else {
        setError(apiError.message || '更新に失敗しました');
      }
      setIsSubmitting(false);
    }
  };

  if (!formData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">読み込み中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ページヘッダー */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900">プロジェクト更新確認</h1>
      </div>

      {/* 確認内容 */}
      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        {error && (
          <div className="p-3 bg-red-100 text-red-700 rounded">
            <div className="font-bold whitespace-pre-wrap">{error}</div>
            {showReloadButton && (
              <button
                onClick={handleReload}
                className="mt-3 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                最新データを再読み込み
              </button>
            )}
          </div>
        )}

        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-4 py-2 border-b">
            <div className="font-bold text-gray-700">プロジェクトID</div>
            <div className="col-span-2 text-gray-900">{formData.projectId}</div>
          </div>

          <div className="grid grid-cols-3 gap-4 py-2 border-b">
            <div className="font-bold text-gray-700">事業部/部門</div>
            <div className="col-span-2 text-gray-900">
              {formData.divisionId} / {formData.organizationId}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 py-2 border-b">
            <div className="font-bold text-gray-700">PJ名</div>
            <div className="col-span-2 text-gray-900">{formData.projectName}</div>
          </div>

          <div className="grid grid-cols-3 gap-4 py-2 border-b">
            <div className="font-bold text-gray-700">PJ種別</div>
            <div className="col-span-2 text-gray-900">
              {getCodeLabel(CODE_IDS.PROJECT_TYPE, formData.projectType)}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 py-2 border-b">
            <div className="font-bold text-gray-700">PJ分類</div>
            <div className="col-span-2 text-gray-900">
              {getCodeLabel(CODE_IDS.PROJECT_CLASS, formData.projectClass)}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 py-2 border-b">
            <div className="font-bold text-gray-700">売上高(千円)</div>
            <div className="col-span-2 text-gray-900">
              {formData.sales && formData.sales !== '' ? Number(formData.sales).toLocaleString() : '-'}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 py-2 border-b">
            <div className="font-bold text-gray-700">顧客</div>
            <div className="col-span-2 text-gray-900">{formData.clientName}</div>
          </div>

          <div className="grid grid-cols-3 gap-4 py-2 border-b">
            <div className="font-bold text-gray-700">PM</div>
            <div className="col-span-2 text-gray-900">{formData.projectManager}</div>
          </div>

          <div className="grid grid-cols-3 gap-4 py-2 border-b">
            <div className="font-bold text-gray-700">PL</div>
            <div className="col-span-2 text-gray-900">{formData.projectLeader}</div>
          </div>

          <div className="grid grid-cols-3 gap-4 py-2 border-b">
            <div className="font-bold text-gray-700">開始日</div>
            <div className="col-span-2 text-gray-900">{formatDate(formData.projectStartDate)}</div>
          </div>

          <div className="grid grid-cols-3 gap-4 py-2 border-b">
            <div className="font-bold text-gray-700">終了日</div>
            <div className="col-span-2 text-gray-900">{formatDate(formData.projectEndDate)}</div>
          </div>

          <div className="grid grid-cols-3 gap-4 py-2 border-b">
            <div className="font-bold text-gray-700">備考</div>
            <div className="col-span-2 text-gray-900 whitespace-pre-wrap">
              {formData.note || '-'}
            </div>
          </div>
        </div>

        {/* ボタン */}
        <div className="flex justify-center gap-4 pt-6">
          <button
            type="button"
            onClick={handleBack}
            disabled={isSubmitting}
            className="px-8 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50"
          >
            戻る
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-8 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
          >
            {isSubmitting ? '更新中...' : '更新'}
          </button>
        </div>
      </div>
    </div>
  );
}
