/**
 * Next.js認証ミドルウェア
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// 認証不要なパス
const PUBLIC_PATHS = ['/login'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 認証不要なパスはスルー
  if (PUBLIC_PATHS.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // 静的ファイルやNext.js内部パスはスルー
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // ローカルストレージはサーバーサイドで取得できないため、
  // クライアントサイドでチェックする方式を採用
  // ここではリダイレクトのみ行う

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
