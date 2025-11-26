/**
 * 認証API
 */

import { apiClient } from './client';
import type { LoginRequest, LoginResponse, RefreshTokenRequest } from '../types';

/**
 * ログイン
 */
export async function login(data: LoginRequest): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/api/auth/login', data);
  return response.data;
}

/**
 * トークンリフレッシュ
 */
export async function refreshToken(data: RefreshTokenRequest): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/api/auth/refresh', data);
  return response.data;
}

/**
 * ログアウト
 */
export async function logout(): Promise<void> {
  await apiClient.post('/api/auth/logout');
}
