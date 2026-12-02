import { NextResponse } from 'next/server';

export function middleware(request) {
  const url = request.nextUrl.clone();

  // Route /ide/<encoded-sandbox-host>/... to the sandbox
  if (url.pathname.startsWith('/ide/')) {
    const parts = url.pathname.split('/');
    const targetHost = parts[2]; // e.g., sb-1234.vercel.run
    const remainingPath = '/' + parts.slice(3).join('/');

    if (targetHost) {
      const destination = new URL(remainingPath + url.search, `https://${targetHost}`);
      return NextResponse.rewrite(destination);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/ide/:path*',
};
