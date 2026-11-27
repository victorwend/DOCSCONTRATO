import { NextRequest, NextResponse } from 'next/server';

/**
 * Barreira no servidor para as páginas do painel: sem sessão válida, redireciona para /login
 * ANTES de entregar a página. Ficam abertas apenas:
 *   /login, /enviar/* (link do solicitante), /api/* (a API faz a própria checagem) e arquivos estáticos.
 * A API continua sendo a barreira principal: toda rota de dados exige login (ou token válido no portal).
 */
const SESSION_COOKIE = 'pd_session';

export const config = {
  matcher: ['/((?!login|enviar/|api/|_next/|favicon|logo-pavidez\\.png|robots\\.txt).*)'],
  runtime: 'nodejs',
};

function b64urlToBytes(s: string): Uint8Array<ArrayBuffer> {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Valida o JWT HS256 da sessão (assinatura, emissor e validade). */
async function validSession(token: string | undefined, secret: string | undefined): Promise<boolean> {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  if (!secret) return true; // sem o segredo no site, a checagem completa fica só na API
  try {
    const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[0])));
    if (header.alg !== 'HS256') return false;
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('HMAC', key, b64urlToBytes(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
    if (!ok) return false;
    const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[1])));
    if (payload.iss !== 'pavidez-docs') return false;
    if (typeof payload.exp !== 'number' || payload.exp * 1000 < Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const ok = await validSession(req.cookies.get(SESSION_COOKIE)?.value, process.env.JWT_SECRET);
  if (ok) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.search = '';
  const next = req.nextUrl.pathname + req.nextUrl.search;
  if (next && next !== '/') url.searchParams.set('next', next);
  const res = NextResponse.redirect(url);
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
