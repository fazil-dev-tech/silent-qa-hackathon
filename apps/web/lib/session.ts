export interface SessionPayload {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  role: 'tester' | 'lead' | 'admin' | string;
  ts: number;
  exp?: number;
}

const SESSION_COOKIE_NAME = 'sqa_session';
const DEFAULT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SMTP_PASS ||
    process.env.LLM_API_KEY ||
    'silent-qa-dev-session-signing-key-2026'
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array<ArrayBuffer> | null {
  try {
    const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
    const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad;
    const bin = atob(b64);
    const buffer = new ArrayBuffer(bin.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(): Promise<CryptoKey> {
  const secretBytes = new TextEncoder().encode(getSessionSecret());
  return crypto.subtle.importKey(
    'raw',
    secretBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  const fullPayload: SessionPayload = {
    ...payload,
    ts: payload.ts || Date.now(),
    exp: payload.exp || Date.now() + DEFAULT_TTL_MS,
  };
  const payloadBytes = new TextEncoder().encode(JSON.stringify(fullPayload));
  const payloadB64 = toBase64Url(payloadBytes);
  const key = await importHmacKey();
  const data = new TextEncoder().encode(payloadB64);
  const signature = await crypto.subtle.sign('HMAC', key, data);
  const sigB64 = toBase64Url(new Uint8Array(signature));
  return `${payloadB64}.${sigB64}`;
}

export async function verifySessionToken(rawValue?: string | null): Promise<SessionPayload | null> {
  if (!rawValue || typeof rawValue !== 'string') return null;

  const trimmed = rawValue.trim();
  const parts = trimmed.split('.');
  if (parts.length !== 2) {
    return null;
  }

  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const sigBytes = fromBase64Url(sigB64);
  const payloadBytes = fromBase64Url(payloadB64);
  if (!sigBytes || !payloadBytes) return null;

  try {
    const key = await importHmacKey();
    const data = new TextEncoder().encode(payloadB64);
    const isValid = await crypto.subtle.verify('HMAC', key, sigBytes, data);
    if (!isValid) return null;

    const decoded = JSON.parse(new TextDecoder().decode(payloadBytes)) as SessionPayload;
    if (!decoded || typeof decoded !== 'object') return null;
    if (typeof decoded.exp === 'number' && Date.now() > decoded.exp) return null;
    if (!decoded.email && !decoded.name && !decoded.role) return null;

    return decoded;
  } catch {
    return null;
  }
}

export function extractCookieValue(cookieHeader: string | null, name = SESSION_COOKIE_NAME): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx === -1) continue;
    const key = pair.slice(0, eqIdx).trim();
    if (key === name) {
      const val = pair.slice(eqIdx + 1).trim();
      try {
        return decodeURIComponent(val);
      } catch {
        return val;
      }
    }
  }
  return null;
}

export async function getSessionFromRequest(req: Request): Promise<SessionPayload | null> {
  const anyReq = req as any;
  if (anyReq?.cookies?.get) {
    const cookieObj = anyReq.cookies.get(SESSION_COOKIE_NAME);
    if (cookieObj?.value) {
      return verifySessionToken(cookieObj.value);
    }
  }
  const raw = extractCookieValue(req.headers.get('cookie'));
  return verifySessionToken(raw);
}

export async function requireRole(
  req: Request,
  allowedRoles?: string[]
): Promise<{ session: SessionPayload } | { errorResponse: Response }> {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return {
      errorResponse: new Response(JSON.stringify({ error: 'Authentication required' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      }),
    };
  }
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
    return {
      errorResponse: new Response(JSON.stringify({ error: 'Insufficient privileges' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      }),
    };
  }
  return { session };
}
