'use client';

/**
 * ヘッダーコンポーネント
 */

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores';

export function Header() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="bg-blue-600 text-white shadow-md">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold">Proman</h1>
            <span className="text-sm text-blue-100">プロジェクト管理システム</span>
          </div>

          <div className="flex items-center space-x-4">
            {user && (
              <>
                <div className="text-sm">
                  <span className="text-blue-100">ログイン中: </span>
                  <span className="font-semibold">{user.userName || user.loginId}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 rounded text-sm font-medium transition-colors"
                >
                  ログアウト
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
