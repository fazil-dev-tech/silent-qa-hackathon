import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { supabaseAdmin } from '@/lib/supabase';
import { signSessionToken } from '@/lib/session';

export const dynamic = 'force-dynamic';

function timingSafeMatch(input: string, expected: string): boolean {
  const h1 = crypto.createHash('sha256').update(input).digest();
  const h2 = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(h1, h2);
}

export async function POST(req: Request) {
  try {
    const { id, password } = await req.json();

    if (!id || !password) {
      return NextResponse.json(
        { error: 'Administrator ID and password are required' },
        { status: 400 }
      );
    }

    const cleanId = String(id).trim();
    const cleanPassword = String(password);

    const expectedAdminId = process.env.ADMIN_USER_ID || 'TGVINCENZO';
    const expectedAdminPass = process.env.ADMIN_PASSWORD || 'Adil123#';

    // Constant-time verification of authorized Admin credentials
    const isAuthorized =
      timingSafeMatch(cleanId.toUpperCase(), expectedAdminId.toUpperCase()) &&
      timingSafeMatch(cleanPassword, expectedAdminPass);

    if (!isAuthorized) {
      // Audit failed admin attempt
      try {
        await supabaseAdmin.from('audit_log').insert({
          id: crypto.randomUUID(),
          action: 'ADMIN_LOGIN_FAILED',
          target_id: cleanId,
          details: { attempted_id: cleanId, ip: req.headers.get('x-forwarded-for') || 'local' },
          timestamp: new Date().toISOString(),
        });
      } catch {
        // non-blocking audit
      }

      return NextResponse.json(
        { error: 'Invalid Administrator ID or password' },
        { status: 401 }
      );
    }

    // Ensure admin profile exists in database asynchronously (zero delay for login response)
    const adminSessionId = '22222222-2222-2222-2222-222222222222';
    (async () => {
      try {
        await supabaseAdmin.from('profiles').upsert(
          {
            id: adminSessionId,
            email: 'tgvincenzo@silentqa.internal',
            role: 'admin',
            org_id: '11111111-1111-1111-1111-111111111111',
          },
          { onConflict: 'email' }
        );

        await supabaseAdmin.from('audit_log').insert({
          id: crypto.randomUUID(),
          action: 'ADMIN_LOGIN_SUCCESS',
          target_id: adminSessionId,
          details: { admin_id: 'TGVINCENZO', role: 'admin' },
          timestamp: new Date().toISOString(),
        });
      } catch (dbErr: any) {
        console.warn('[Admin DB Warning]:', dbErr?.message);
      }
    })();

    const response = NextResponse.json({
      success: true,
      message: 'Administrator authentication successful',
      user: {
        id: adminSessionId,
        name: 'TGVINCENZO',
        role: 'admin',
      },
      redirect: '/admin',
    });

    const signedToken = await signSessionToken({
      id: adminSessionId,
      name: 'TGVINCENZO',
      email: 'tgvincenzo@silentqa.internal',
      role: 'admin',
      ts: Date.now(),
    });

    // Set signed HTTP-only session cookie
    response.cookies.set({
      name: 'sqa_session',
      value: signedToken,
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      sameSite: 'lax',
    });

    return response;
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Authentication service error', message: err?.message },
      { status: 500 }
    );
  }
}

