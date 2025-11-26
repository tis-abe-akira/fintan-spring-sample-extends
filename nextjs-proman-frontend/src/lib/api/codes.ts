/**
 * コード管理API
 */

import { apiClient } from './client';
import type { CodeListResponse, OrganizationListResponse } from '../types';

/**
 * コード一覧取得
 */
export async function getCodes(codeIds: string[]): Promise<CodeListResponse> {
  const response = await apiClient.get<CodeListResponse>('/api/codes', {
    params: {
      codeIds: codeIds.join(','),
    },
  });
  return response.data;
}

/**
 * 組織一覧取得
 */
export async function getOrganizations(): Promise<OrganizationListResponse> {
  const response = await apiClient.get<OrganizationListResponse>('/api/organizations');
  return response.data;
}
