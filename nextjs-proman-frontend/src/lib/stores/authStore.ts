/**
 * 認証Zustandストア
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, AuthState } from '../types';
import * as authApi from '../api/auth';
import { setAccessToken, setRefreshToken, clearTokens } from '../api/client';

interface AuthStore extends AuthState {
  login: (loginId: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  hasRole: (role: string) => boolean;
  initialize: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,

      /**
       * ログイン
       */
      login: async (loginId: string, password: string) => {
        const response = await authApi.login({ loginId, userPassword: password });

        // トークンをlocalStorageに保存
        setAccessToken(response.accessToken);
        setRefreshToken(response.refreshToken);

        // JWTをデコードしてユーザー情報を取得（簡易実装）
        const user = decodeJWT(response.accessToken);

        set({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
          user,
          isAuthenticated: true,
        });
      },

      /**
       * ログアウト
       */
      logout: () => {
        try {
          authApi.logout();
        } catch (error) {
          console.error('Logout API error:', error);
        } finally {
          // ローカルストレージとストアをクリア
          clearTokens();
          set({
            accessToken: null,
            refreshToken: null,
            user: null,
            isAuthenticated: false,
          });
        }
      },

      /**
       * ユーザー情報設定
       */
      setUser: (user: User) => {
        set({ user });
      },

      /**
       * ロール権限チェック
       */
      hasRole: (role: string): boolean => {
        const state = get();
        return state.user?.roles?.includes(role) ?? false;
      },

      /**
       * 初期化（ページリロード時などに使用）
       */
      initialize: () => {
        const accessToken = typeof window !== 'undefined'
          ? localStorage.getItem('accessToken')
          : null;

        if (accessToken) {
          const user = decodeJWT(accessToken);
          set({
            accessToken,
            refreshToken: typeof window !== 'undefined'
              ? localStorage.getItem('refreshToken')
              : null,
            user,
            isAuthenticated: true,
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

/**
 * JWT簡易デコード（Base64）
 * 注意: これは署名検証をしていない簡易実装です
 * 本番環境では適切なライブラリ（jose, jsonwebtokenなど）を使用してください
 */
function decodeJWT(token: string): User | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const payload = JSON.parse(atob(parts[1]));

    return {
      userId: payload.userId || 0,
      loginId: payload.sub || '',
      userName: payload.userName || '',
      roles: payload.authorities || [],
    };
  } catch (error) {
    console.error('JWT decode error:', error);
    return null;
  }
}
