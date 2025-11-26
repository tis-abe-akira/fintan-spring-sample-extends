'use client';

/**
 * プロジェクト更新画面（編集）
 */

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCodeStore, useInitializeCodes } from '@/lib/stores';
import { beginProjectUpdate } from '@/lib/api';
import { handleApiError } from '@/lib/api';
import { CODE_IDS } from '@/lib/types';
import { projectUpdateSchema } from '@/lib/validation/projectUpdateSchema';
import ClientSelectModal from '@/components/ClientSelectModal';
import type { ProjectUpdateFormData } from '@/lib/validation/projectUpdateSchema';
import type { Organization, Client } from '@/lib/types';

export default function ProjectEditPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = Number(params.projectId);

  const [transactionToken, setTransactionToken] = useState('');
  const [divisions, setDivisions] = useState<Organization[]>([]);
  const [departments, setDepartments] = useState<Organization[]>([]);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // コードストア
  const codes = useCodeStore((state) => state.codes);
  const { initialize } = useInitializeCodes();

  // フォーム管理
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProjectUpdateFormData>({
    resolver: zodResolver(projectUpdateSchema),
    defaultValues: {
      projectId: 0,
      projectName: '',
      projectType: '',
      projectClass: '',
      projectStartDate: '',
      projectEndDate: '',
      clientId: '',
      clientName: '',
      projectManager: '',
      projectLeader: '',
      note: '',
      sales: '',
      divisionId: '',
      organizationId: '',
      versionNo: 0,
    },
  });

  const selectedDivisionId = watch('divisionId');
  const subOrganizations = selectedDivisionId
    ? departments.filter((dept) => {
        const division = divisions.find((d) => d.organizationId === Number(selectedDivisionId));
        return division && dept.organizationId > division.organizationId;
      })
    : [];

  // 事業部変更時に部門をリセット（初回ロード時は除外）
  useEffect(() => {
    if (!isLoading && selectedDivisionId) {
      const currentOrgId = watch('organizationId');
      const isValidOrg = subOrganizations.some(
        (org) => org.organizationId === Number(currentOrgId)
      );
      if (!isValidOrg) {
        setValue('organizationId', '');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDivisionId]);

  // 初期データ読み込みと既存プロジェクトデータのプリセット
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError('');

      try {
        // コードマスタとプロジェクトデータを並行取得
        await initialize();
        const response = await beginProjectUpdate(projectId);

        setTransactionToken(response.transactionToken);
        setDivisions(response.divisions);
        setDepartments(response.departments);

        // 既存プロジェクトデータをフォームにプリセット
        const project = response.project;
        setValue('projectId', project.projectId);
        setValue('projectName', project.projectName);
        setValue('projectType', project.projectType);
        setValue('projectClass', project.projectClass);
        setValue('projectStartDate', project.projectStartDate);
        setValue('projectEndDate', project.projectEndDate);
        setValue('clientId', String(project.clientId));
        setValue('projectManager', project.projectManager);
        setValue('projectLeader', project.projectLeader);
        setValue('note', project.note || '');
        setValue('sales', project.sales != null ? String(project.sales) : '');
        setValue('divisionId', String(project.divisionId));
        setValue('organizationId', String(project.organizationId));
        setValue('versionNo', project.versionNo);

        // clientNameは backend が返す場合のみ設定（なければ空文字）
        setValue('clientName', project.clientName || '');
      } catch (err) {
        const apiError = handleApiError(err);
        setError(apiError.message || 'データの取得に失敗しました');
      } finally {
        setIsLoading(false);
      }
    };

    if (projectId) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const handleClientSelect = (client: Client) => {
    setValue('clientId', String(client.clientId));
    setValue('clientName', client.clientName);
  };

  const onSubmit = (data: ProjectUpdateFormData) => {
    // 確認画面へ遷移（フォームデータとトークンをsessionStorageに保存）
    sessionStorage.setItem('projectUpdateData', JSON.stringify(data));
    sessionStorage.setItem('projectUpdateToken', transactionToken);
    router.push(`/projects/${projectId}/edit/confirm`);
  };

  if (isLoading) {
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
        <h1 className="text-2xl font-bold text-gray-900">プロジェクト更新</h1>
      </div>

      {/* 入力フォーム */}
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 space-y-4">
        {error && <div className="p-3 bg-red-100 text-red-700 rounded font-bold">{error}</div>}

        {/* Hidden fields */}
        <input type="hidden" {...register('projectId')} />
        <input type="hidden" {...register('versionNo')} />

        {/* 事業部/部門 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="divisionId" className="block text-sm font-bold text-gray-700 mb-1">
              事業部<span className="text-red-600">*</span>
            </label>
            <select
              id="divisionId"
              {...register('divisionId')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value=""></option>
              {divisions.map((org) => (
                <option key={org.organizationId} value={org.organizationId}>
                  {org.organizationName}
                </option>
              ))}
            </select>
            {errors.divisionId && (
              <p className="mt-1 text-sm text-red-600">{errors.divisionId.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="organizationId" className="block text-sm font-bold text-gray-700 mb-1">
              部門<span className="text-red-600">*</span>
            </label>
            <select
              id="organizationId"
              {...register('organizationId')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={!selectedDivisionId}
            >
              <option value=""></option>
              {subOrganizations.map((org) => (
                <option key={org.organizationId} value={org.organizationId}>
                  {org.organizationName}
                </option>
              ))}
            </select>
            {errors.organizationId && (
              <p className="mt-1 text-sm text-red-600">{errors.organizationId.message}</p>
            )}
          </div>
        </div>

        {/* PJ名 */}
        <div>
          <label htmlFor="projectName" className="block text-sm font-bold text-gray-700 mb-1">
            PJ名<span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            id="projectName"
            {...register('projectName')}
            placeholder="PJ名"
            maxLength={128}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.projectName && (
            <p className="mt-1 text-sm text-red-600">{errors.projectName.message}</p>
          )}
        </div>

        {/* PJ種別・PJ分類 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="projectType" className="block text-sm font-bold text-gray-700 mb-1">
              PJ種別<span className="text-red-600">*</span>
            </label>
            <select
              id="projectType"
              {...register('projectType')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value=""></option>
              {codes[CODE_IDS.PROJECT_TYPE]?.map((code) => (
                <option key={code.value} value={code.value}>
                  {code.label}
                </option>
              ))}
            </select>
            {errors.projectType && (
              <p className="mt-1 text-sm text-red-600">{errors.projectType.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              PJ分類<span className="text-red-600">*</span>
            </label>
            <div className="flex flex-wrap gap-4">
              {codes[CODE_IDS.PROJECT_CLASS]?.map((code) => (
                <label key={code.value} className="inline-flex items-center">
                  <input
                    type="radio"
                    value={code.value}
                    {...register('projectClass')}
                    className="form-radio border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">{code.label}</span>
                </label>
              ))}
            </div>
            {errors.projectClass && (
              <p className="mt-1 text-sm text-red-600">{errors.projectClass.message}</p>
            )}
          </div>
        </div>

        {/* 売上高・顧客 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="sales" className="block text-sm font-bold text-gray-700 mb-1">
              売上高(千円)
            </label>
            <input
              type="text"
              id="sales"
              {...register('sales')}
              placeholder="売上高"
              maxLength={9}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.sales && <p className="mt-1 text-sm text-red-600">{errors.sales.message}</p>}
          </div>

          <div>
            <label htmlFor="clientName" className="block text-sm font-bold text-gray-700 mb-1">
              顧客<span className="text-red-600">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                id="clientName"
                {...register('clientName')}
                placeholder="顧客"
                readOnly
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
              />
              <input type="hidden" {...register('clientId')} />
              <button
                type="button"
                onClick={() => setIsClientModalOpen(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                選択
              </button>
            </div>
            {errors.clientId && (
              <p className="mt-1 text-sm text-red-600">{errors.clientId.message}</p>
            )}
          </div>
        </div>

        {/* PM・PL */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="projectManager" className="block text-sm font-bold text-gray-700 mb-1">
              PM<span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              id="projectManager"
              {...register('projectManager')}
              placeholder="PM"
              maxLength={128}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.projectManager && (
              <p className="mt-1 text-sm text-red-600">{errors.projectManager.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="projectLeader" className="block text-sm font-bold text-gray-700 mb-1">
              PL<span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              id="projectLeader"
              {...register('projectLeader')}
              placeholder="PL"
              maxLength={128}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.projectLeader && (
              <p className="mt-1 text-sm text-red-600">{errors.projectLeader.message}</p>
            )}
          </div>
        </div>

        {/* 開始日・終了日 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="projectStartDate" className="block text-sm font-bold text-gray-700 mb-1">
              開始日<span className="text-red-600">*</span>
            </label>
            <input
              type="date"
              id="projectStartDate"
              {...register('projectStartDate')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.projectStartDate && (
              <p className="mt-1 text-sm text-red-600">{errors.projectStartDate.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="projectEndDate" className="block text-sm font-bold text-gray-700 mb-1">
              終了日<span className="text-red-600">*</span>
            </label>
            <input
              type="date"
              id="projectEndDate"
              {...register('projectEndDate')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.projectEndDate && (
              <p className="mt-1 text-sm text-red-600">{errors.projectEndDate.message}</p>
            )}
          </div>
        </div>

        {/* 備考 */}
        <div>
          <label htmlFor="note" className="block text-sm font-bold text-gray-700 mb-1">
            備考
          </label>
          <textarea
            id="note"
            {...register('note')}
            maxLength={512}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          ></textarea>
          {errors.note && <p className="mt-1 text-sm text-red-600">{errors.note.message}</p>}
        </div>

        {/* ボタン */}
        <div className="flex justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={() => router.push(`/projects/${projectId}`)}
            className="px-8 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            キャンセル
          </button>
          <button
            type="submit"
            className="px-8 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            確認
          </button>
        </div>
      </form>

      {/* 顧客選択モーダル */}
      <ClientSelectModal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        onSelect={handleClientSelect}
      />
    </div>
  );
}
