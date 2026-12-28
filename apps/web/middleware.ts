// Lets the Expo web preview, served from another port, call the API in development.
// Native apps send no Origin and need none of this.
import { NextResponse, type NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const allowed = process.env.MG_CORS_ORIGIN;
  if (!allowed || req.headers.get('origin') !== allowed) return NextResponse.next();
  const res = req.method === 'OPTIONS' ? new NextResponse(null, { status: 204 }) : NextResponse.next();
  res.headers.set('Access-Control-Allow-Origin', allowed);
  res.headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  res.headers.set('Vary', 'Origin');
  return res;
}

export const config = { matcher: '/api/:path*' };
