import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySessionToken } from '@/lib/session';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Handle global CORS preflight OPTIONS requests immediately
  if (req.method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
      },
    });
  }

  const sessionCookie = req.cookies.get('sqa_session');
  const session = await verifySessionToken(sessionCookie?.value);

  const isAuthenticated = Boolean(session && (session.email || session.name || session.role));
  const isAdmin = session?.role === 'admin';

  // 1. Admin-only API Route Protection (/api/admin/* and /api/audit)
  if (pathname.startsWith('/api/admin') || pathname.startsWith('/api/audit')) {
    if (!isAuthenticated) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    if (!isAdmin) {
      return NextResponse.json({ error: 'Administrator privileges required' }, { status: 403 });
    }
  }

  // 2. Page Route Protection (/app and /admin)
  if (pathname.startsWith('/app') || pathname.startsWith('/admin')) {
    if (!isAuthenticated) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Admin-only protection for /admin routes
    if (pathname.startsWith('/admin') && !isAdmin) {
      return NextResponse.redirect(new URL('/app', req.url));
    }
  }

  // 3. Redirect already logged-in users away from /login
  if (pathname === '/login' && isAuthenticated) {
    const target = isAdmin ? '/admin' : '/app';
    return NextResponse.redirect(new URL(target, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/app', '/app/:path*', '/admin', '/admin/:path*', '/login', '/api/:path*'],
};

