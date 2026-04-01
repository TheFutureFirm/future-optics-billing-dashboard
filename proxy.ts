import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Exclude static files and api routes from middleware check
  if (
    pathname.includes('.') || 
    pathname.startsWith('/api/') || 
    pathname.startsWith('/_next/')
  ) {
    return NextResponse.next();
  }

  // Check for the session cookie
  const session = request.cookies.get('dashboard_session')?.value;

  // Protect /dashboard routes
  if (pathname.startsWith('/dashboard')) {
    if (!session) {
      // Redirect to login if unauthenticated
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // Admin route guard
    if (pathname.startsWith('/dashboard/admin')) {
      try {
        const parsedSession = JSON.parse(decodeURIComponent(session));
        if (parsedSession.role !== 'superadmin') {
          return NextResponse.redirect(new URL('/dashboard', request.url));
        }
      } catch {
        // If session parsing fails, fallback to login
        return NextResponse.redirect(new URL('/login', request.url));
      }
    }
  }

  // If trying to access login page while authenticated, redirect to dashboard
  if (pathname === '/login' || pathname === '/') {
    if (session) {
      try {
        const parsedSession = JSON.parse(decodeURIComponent(session));
        if (parsedSession.role === 'superadmin') {
          return NextResponse.redirect(new URL('/dashboard/admin', request.url));
        }
      } catch {
        // Fallback to regular dashboard if parsing fails but session exists
      }
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
