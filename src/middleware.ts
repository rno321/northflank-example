import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // For demo purposes, we're not enforcing strict auth
  // In production, implement proper authentication middleware
  
  const publicPaths = ['/', '/auth/signin', '/api/auth'];
  const isPublicPath = publicPaths.some(path => 
    request.nextUrl.pathname.startsWith(path)
  );

  if (isPublicPath) {
    return NextResponse.next();
  }

  // Add demo user header if not authenticated
  // In production, verify JWT token and extract real user ID
  const response = NextResponse.next();
  if (!request.headers.get('x-user-id')) {
    response.headers.set('x-user-id', 'demo-user');
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

