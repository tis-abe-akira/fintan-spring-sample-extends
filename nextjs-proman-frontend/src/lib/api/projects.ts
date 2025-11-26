/**
 * プロジェクトAPI
 */

import { apiClient } from './client';
import type {
  Project,
  ProjectSearchRequest,
  ProjectSearchResponse,
  ProjectCreateRequest,
  ProjectUpdateRequest,
  ProjectCreateBeginResponse,
  ProjectUpdateEditResponse,
  ClientSearchRequest,
  ClientSearchResponse,
} from '../types';

/**
 * プロジェクト検索
 */
export async function searchProjects(params: ProjectSearchRequest): Promise<ProjectSearchResponse> {
  const response = await apiClient.get<ProjectSearchResponse>('/api/projects', { params });
  return response.data;
}

/**
 * プロジェクト詳細取得
 */
export async function getProject(projectId: number): Promise<Project> {
  const response = await apiClient.get<Project>(`/api/projects/${projectId}`);
  return response.data;
}

/**
 * プロジェクト作成開始（トークン取得）
 */
export async function beginProjectCreate(): Promise<ProjectCreateBeginResponse> {
  const response = await apiClient.get<ProjectCreateBeginResponse>('/api/projects/create/begin');
  return response.data;
}

/**
 * プロジェクト作成
 */
export async function createProject(
  data: ProjectCreateRequest,
  transactionToken: string
): Promise<void> {
  await apiClient.post('/api/projects', data, {
    headers: {
      'X-Transaction-Token': transactionToken,
    },
  });
}

/**
 * プロジェクト更新開始（トークンと既存データ取得）
 */
export async function beginProjectUpdate(projectId: number): Promise<ProjectUpdateEditResponse> {
  const response = await apiClient.get<ProjectUpdateEditResponse>(
    `/api/projects/${projectId}/edit`
  );
  return response.data;
}

/**
 * プロジェクト更新
 */
export async function updateProject(
  projectId: number,
  data: ProjectUpdateRequest,
  transactionToken: string
): Promise<void> {
  await apiClient.put(`/api/projects/${projectId}`, data, {
    headers: {
      'X-Transaction-Token': transactionToken,
    },
  });
}

/**
 * プロジェクト削除
 */
export async function deleteProject(projectId: number): Promise<void> {
  await apiClient.delete(`/api/projects/${projectId}`);
}

/**
 * 顧客検索
 */
export async function searchClients(params: ClientSearchRequest): Promise<ClientSearchResponse> {
  const response = await apiClient.get<ClientSearchResponse>('/api/clients', { params });
  return response.data;
}
