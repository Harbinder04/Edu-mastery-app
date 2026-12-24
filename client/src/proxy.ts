import { NextResponse, type NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function proxy(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.JWT_SECRET });

  if (!token) {
    return NextResponse.redirect(new URL('/signup', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/upload/:path*'],
};
