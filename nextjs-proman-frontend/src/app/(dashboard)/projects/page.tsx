'use client';

/**
 * プロジェクト検索画面（完全版）
 */

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCodeStore, useInitializeCodes } from '@/lib/stores';
import { searchProjects } from '@/lib/api';
import { handleApiError } from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/utils';
import { projectSearchSchema, type ProjectSearchFormData } from '@/lib/validation/projectSearchSchema';
import type { Project, ProjectSearchResponse } from '@/lib/types';

export default function ProjectsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchResult, setSearchResult] = useState<ProjectSearchResponse | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(0);

  // コードストア
  const codes = useCodeStore((state) => state.codes);
  const organizations = useCodeStore((state) => state.organizations);
  const getCodeLabel = useCodeStore((state) => state.getCodeLabel);
  const getDivisionName = useCodeStore((state) => state.getDivisionName);
  const getOrganizationName = useCodeStore((state) => state.getOrganizationName);
  const getOrganizationsByDivision = useCodeStore((state) => state.getOrganizationsByDivision);
  const { initialize } = useInitializeCodes();

  // フォーム管理
  const { register, handleSubmit, watch, formState: { errors }, setValue } = useForm<ProjectSearchFormData>({
    resolver: zodResolver(projectSearchSchema),
    defaultValues: {
      projectName: '',
      projectTypes: [],
      projectClasses: [],
      divisionId: '',
      organizationId: '',
      salesFrom: '',
      salesTo: '',
      projectStartDateFrom: '',
      projectStartDateTo: '',
      projectEndDateFrom: '',
      projectEndDateTo: '',
    },
  });

  const selectedDivisionId = watch('divisionId');
  const subOrganizations = selectedDivisionId
    ? getOrganizationsByDivision(selectedDivisionId)
    : [];

  // 事業部変更時に部門をリセット
  useEffect(() => {
    setValue('organizationId', '');
  }, [selectedDivisionId, setValue]);

  // 初期データ読み込み
  useEffect(() => {
    initialize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // URLパラメータから検索実行
  useEffect(() => {
    const shouldSearch = searchParams.get('search') === 'true';
    if (shouldSearch) {
      handleSubmit(onSubmit)();
    }
  }, [searchParams]);

  const onSubmit = async (data: ProjectSearchFormData, page?: number) => {
    setError('');
    setIsSearching(true);

    // ページ指定がない場合は0（検索ボタン押下時）
    // React Hook FormのhandleSubmitは第2引数にeventオブジェクトを渡すので、数値チェックが必要
    const targetPage = (typeof page === 'number') ? page : 0;

    try {
      const response = await searchProjects({
        projectName: data.projectName || undefined,
        projectTypes: data.projectTypes && data.projectTypes.length > 0 ? data.projectTypes : undefined,
        projectClasses: data.projectClasses && data.projectClasses.length > 0 ? data.projectClasses : undefined,
        divisionId: (data.divisionId && data.divisionId !== '') ? Number(data.divisionId) : undefined,
        organizationId: (data.organizationId && data.organizationId !== '') ? Number(data.organizationId) : undefined,
        salesFrom: (data.salesFrom && data.salesFrom !== '') ? Number(data.salesFrom) : undefined,
        salesTo: (data.salesTo && data.salesTo !== '') ? Number(data.salesTo) : undefined,
        projectStartDateFrom: data.projectStartDateFrom || undefined,
        projectStartDateTo: data.projectStartDateTo || undefined,
        projectEndDateFrom: data.projectEndDateFrom || undefined,
        projectEndDateTo: data.projectEndDateTo || undefined,
        pageNumber: targetPage,
      });

      setSearchResult(response);
      setCurrentPage(targetPage);

      if (response.totalElements === 0) {
        setError('検索条件に一致するプロジェクトが見つかりませんでした。');
      }
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.message || '検索に失敗しました');
    } finally {
      setIsSearching(false);
    }
  };

  const handlePageChange = (page: number) => {
    const formData = watch();
    onSubmit(formData, page);
  };

  // ユニークな事業部一覧
  const topOrganizations = Array.from(
    new Map(organizations.map((org) => [org.divisionId, org])).values()
  );

  return (
    <div className="space-y-6">
      {/* ページヘッダー */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900">プロジェクト検索</h1>
      </div>

      {/* 検索フォーム */}
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 space-y-4">
        {error && searchResult?.totalElements === 0 && (
          <div className="text-red-600 font-bold">{error}</div>
        )}

        {/* 事業部・部門 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="divisionId" className="block text-sm font-bold text-gray-700 mb-1">
              事業部
            </label>
            <select
              id="divisionId"
              {...register('divisionId')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value=""></option>
              {topOrganizations.map((org) => (
                <option key={org.divisionId} value={org.divisionId}>
                  {org.divisionName}
                </option>
              ))}
            </select>
            {errors.divisionId && (
              <p className="mt-1 text-sm text-red-600">{errors.divisionId.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="organizationId" className="block text-sm font-bold text-gray-700 mb-1">
              部門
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

        {/* PJ種別 */}
        <div>
          <div className="block text-sm font-bold text-gray-700 mb-2">PJ種別</div>
          <div className="flex flex-wrap gap-4">
            {codes['C0300001']?.map((code) => (
              <label key={code.value} className="inline-flex items-center">
                <input
                  type="checkbox"
                  value={code.value}
                  {...register('projectTypes')}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">{code.label}</span>
              </label>
            ))}
          </div>
          {errors.projectTypes && (
            <p className="mt-1 text-sm text-red-600">{errors.projectTypes.message}</p>
          )}
        </div>

        {/* PJ分類 */}
        <div>
          <div className="block text-sm font-bold text-gray-700 mb-2">PJ分類</div>
          <div className="flex flex-wrap gap-4">
            {codes['C0200001']?.map((code) => (
              <label key={code.value} className="inline-flex items-center">
                <input
                  type="checkbox"
                  value={code.value}
                  {...register('projectClasses')}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">{code.label}</span>
              </label>
            ))}
          </div>
          {errors.projectClasses && (
            <p className="mt-1 text-sm text-red-600">{errors.projectClasses.message}</p>
          )}
        </div>

        {/* 売上高 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="salesFrom" className="block text-sm font-bold text-gray-700 mb-1">
              売上高_実績_FROM(千円)
            </label>
            <input
              type="text"
              id="salesFrom"
              {...register('salesFrom')}
              placeholder="売上高_実績_FROM"
              maxLength={9}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.salesFrom && (
              <p className="mt-1 text-sm text-red-600">{errors.salesFrom.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="salesTo" className="block text-sm font-bold text-gray-700 mb-1">
              売上高_実績_TO(千円)
            </label>
            <input
              type="text"
              id="salesTo"
              {...register('salesTo')}
              placeholder="売上高_実績_TO"
              maxLength={9}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.salesTo && (
              <p className="mt-1 text-sm text-red-600">{errors.salesTo.message}</p>
            )}
          </div>
        </div>

        {/* 開始日 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="projectStartDateFrom" className="block text-sm font-bold text-gray-700 mb-1">
              開始日_FROM
            </label>
            <input
              type="date"
              id="projectStartDateFrom"
              {...register('projectStartDateFrom')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.projectStartDateFrom && (
              <p className="mt-1 text-sm text-red-600">{errors.projectStartDateFrom.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="projectStartDateTo" className="block text-sm font-bold text-gray-700 mb-1">
              開始日_TO
            </label>
            <input
              type="date"
              id="projectStartDateTo"
              {...register('projectStartDateTo')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.projectStartDateTo && (
              <p className="mt-1 text-sm text-red-600">{errors.projectStartDateTo.message}</p>
            )}
          </div>
        </div>

        {/* 終了日 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="projectEndDateFrom" className="block text-sm font-bold text-gray-700 mb-1">
              終了日_FROM
            </label>
            <input
              type="date"
              id="projectEndDateFrom"
              {...register('projectEndDateFrom')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.projectEndDateFrom && (
              <p className="mt-1 text-sm text-red-600">{errors.projectEndDateFrom.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="projectEndDateTo" className="block text-sm font-bold text-gray-700 mb-1">
              終了日_TO
            </label>
            <input
              type="date"
              id="projectEndDateTo"
              {...register('projectEndDateTo')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.projectEndDateTo && (
              <p className="mt-1 text-sm text-red-600">{errors.projectEndDateTo.message}</p>
            )}
          </div>
        </div>

        {/* プロジェクト名 */}
        <div>
          <label htmlFor="projectName" className="block text-sm font-bold text-gray-700 mb-1">
            プロジェクト名で検索
          </label>
          <input
            type="text"
            id="projectName"
            {...register('projectName')}
            placeholder="プロジェクト名で検索"
            maxLength={128}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.projectName && (
            <p className="mt-1 text-sm text-red-600">{errors.projectName.message}</p>
          )}
        </div>

        {/* 検索ボタン */}
        <div className="flex justify-center pt-4">
          <button
            type="submit"
            disabled={isSearching}
            className="px-8 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
          >
            {isSearching ? '検索中...' : '検索'}
          </button>
        </div>
      </form>

      {/* 検索結果 */}
      {searchResult && searchResult.totalElements > 0 && (
        <div className="bg-white rounded-lg shadow">
          {/* ページネーション（上部） */}
          <div className="p-4 border-b border-gray-200">
            <Pagination
              currentPage={searchResult.currentPage}
              totalPages={searchResult.totalPages}
              totalCount={searchResult.totalElements}
              onPageChange={handlePageChange}
            />
          </div>

          {/* テーブル */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    PJ名
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    事業部
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    部門
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    PJ種別
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    PJ分類
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    PM
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    売上高_実績(千円)
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    開始日
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    終了日
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {searchResult.projects.map((project) => (
                  <tr key={project.projectId} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/projects/${project.projectId}`}
                        className="text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {project.projectName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {project.divisionName || '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {project.organizationName || '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {getCodeLabel('C0300001', project.projectType)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {getCodeLabel('C0200001', project.projectClass)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {project.projectManager}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 text-right">
                      {formatCurrency(project.sales)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {formatDate(project.projectStartDate)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {formatDate(project.projectEndDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * ページネーションコンポーネント
 */
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  onPageChange: (page: number) => void;
}

function Pagination({ currentPage, totalPages, totalCount, onPageChange }: PaginationProps) {
  const pages: number[] = [];
  const maxVisiblePages = 5;

  let startPage = Math.max(0, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 1);

  if (endPage - startPage < maxVisiblePages - 1) {
    startPage = Math.max(0, endPage - maxVisiblePages + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  return (
    <div className="flex items-center justify-between">
      <div className="text-sm text-gray-700">
        全 <span className="font-semibold">{totalCount}</span> 件
        （<span className="font-semibold">{currentPage + 1}</span> / <span className="font-semibold">{totalPages}</span> ページ）
      </div>

      <div className="flex items-center space-x-2">
        <button
          onClick={() => onPageChange(0)}
          disabled={currentPage === 0}
          className="px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          最初
        </button>
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 0}
          className="px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          前へ
        </button>

        {pages.map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`px-3 py-1 border rounded-md text-sm ${
              page === currentPage
                ? 'bg-blue-600 text-white border-blue-600'
                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {page + 1}
          </button>
        ))}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages - 1}
          className="px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          次へ
        </button>
        <button
          onClick={() => onPageChange(totalPages - 1)}
          disabled={currentPage >= totalPages - 1}
          className="px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          最後
        </button>
      </div>
    </div>
  );
}
