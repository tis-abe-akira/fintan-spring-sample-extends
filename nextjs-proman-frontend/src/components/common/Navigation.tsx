'use client';

/**
 * ナビゲーションメニューコンポーネント
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/stores';

interface NavItem {
  href: string;
  label: string;
  requiredRole?: string;
}

const navItems: NavItem[] = [
  { href: '/projects', label: 'プロジェクト検索' },
  { href: '/projects/create', label: 'プロジェクト登録', requiredRole: 'PROJECT_MANAGER' },
  { href: '/projects/upload', label: 'プロジェクトアップロード', requiredRole: 'PROJECT_MANAGER' },
  { href: '/projects/download', label: 'プロジェクトダウンロード' },
];

export function Navigation() {
  const pathname = usePathname();
  const hasRole = useAuthStore((state) => state.hasRole);

  const filteredNavItems = navItems.filter((item) => {
    if (!item.requiredRole) return true;
    return hasRole(item.requiredRole);
  });

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="container mx-auto px-4">
        <ul className="flex space-x-1">
          {filteredNavItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`
                    inline-block px-4 py-3 text-sm font-medium transition-colors
                    ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-700'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }
                  `}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
