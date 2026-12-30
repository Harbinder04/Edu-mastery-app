import { SignJWT } from 'jose';
import { getToken } from 'next-auth/jwt';
import type { NextRequest } from 'next/server';

const headers = { 'Cache-Control': 'no-store' };
const TOKEN_TTL_SECONDS = 15 * 60;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  const sessionSecret = process.env.JWT_SECRET;
  const uploadSecret = process.env.UPLOAD_AUTH_SECRET;
  if (!sessionSecret || !uploadSecret || !/^[0-9a-f]{64}$/i.test(uploadSecret) || uploadSecret.toLowerCase() === sessionSecret.toLowerCase()) {
    return Response.json({ message: 'Video uploads are not configured.' }, { status: 503, headers });
  }

  const session = await getToken({ req: request, secret: sessionSecret });
  const owner = session?.user_id;
  if (typeof owner !== 'string' || !uuid.test(owner)) {
    return Response.json({ message: 'Sign in to upload a video.' }, { status: 401, headers });
  }

  const token = await new SignJWT({})
    .setProtectedHeader({ alg: 'HS256', typ: 'upload-access+jwt' })
    .setIssuer('edumastery-client')
    .setAudience('edumastery-uploader')
    .setSubject(owner)
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_TTL_SECONDS}s`)
    .sign(Uint8Array.from(Buffer.from(uploadSecret, 'hex')));
  return Response.json({ token, expiresIn: TOKEN_TTL_SECONDS }, { headers });
}
