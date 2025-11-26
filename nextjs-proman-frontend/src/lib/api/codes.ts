/**
 * コード管理API
 */

import { apiClient } from './client';
import type { CodeValue, CodeListResponse, OrganizationListResponse } from '../types';

/**
 * コード一覧取得
 */
export async function getCodes(codeIds: string[]): Promise<Record<string, CodeValue[]>> {
  const response = await apiClient.get<CodeListResponse>('/api/codes', {
    params: {
      codeIds: codeIds.join(','),
    },
  });
  return response.data.codes;
}

/**
 * 組織一覧取得
 */
export async function getOrganizations(): Promise<OrganizationListResponse> {
  const response = await apiClient.get<OrganizationListResponse>('/api/organizations');
  return response.data;
}
