// Saves the server state after a request that may have changed it, and keeps the browser's
// session cookie in step with sign in and sign out.
import { NextRequest } from 'next/server';
import { authenticateRequest, jsonResponse, verifySameOrigin } from '@/lib/api-helpers';
import { persistState } from '@/lib/db/postgres';
import { sendCodeEmail } from '@/lib/email';
import { getServerStore, toPublicUser } from '@/lib/server-store';
import { clearSessionCookie, readSessionCookie, setSessionCookie } from './session-cookie';

type Handler = (req: NextRequest) => Promise<Response>;

export const persisted =
  (handler: Handler): Handler =>
  async (req) => {
    const response = await handler(req);
    await persistState();
    return response;
  };

/** Who the cookie belongs to, under the same checks as a bearer token. */
function restore(req: NextRequest) {
  if (!verifySameOrigin(req)) return jsonResponse({ error: 'Nguồn yêu cầu không hợp lệ.' }, 403);
  const token = readSessionCookie(req);
  const headers = token ? { authorization: `Bearer ${token}` } : undefined;
  const { session } = authenticateRequest(new NextRequest(req.url, { headers }));
  const account = session && getServerStore().accounts.find((a) => a.id === session.sub);
  return jsonResponse(account ? { user: toPublicUser(account), token } : { user: null });
}

export function withSession(handler: Handler): Handler {
  return persisted(async (req) => {
    const body = (await req
      .clone()
      .json()
      .catch(() => null)) as { action?: unknown; contact?: unknown; remember?: unknown } | null;
    if (body?.action === 'restore') return restore(req);
    const response = await handler(req);
    if (!response.ok) return response;
    if (body?.action === 'logout') response.headers.append('Set-Cookie', clearSessionCookie());
    else {
      const data = (await response.clone().json()) as { token?: string; otpPreviewCode?: string };
      const contact = String(body?.contact ?? '')
        .trim()
        .toLowerCase();
      // Once the code has really been emailed, it must not also come back to the screen.
      const sent = Boolean(data.otpPreviewCode) && (await sendCodeEmail(contact, data.otpPreviewCode!));
      // In production the code never reaches the screen: without delivery there is no sign-up.
      if (data.otpPreviewCode && !sent && process.env.NODE_ENV === 'production') {
        const error = contact.includes('@')
          ? 'Chưa gửi được mã xác nhận. Vui lòng thử lại sau.'
          : 'Chưa gửi được mã qua tin nhắn. Hãy đăng ký bằng email.';
        return jsonResponse({ error }, 503);
      }
      const out = sent ? Response.json({ ...data, otpPreviewCode: undefined }, response) : response;
      if (data.token)
        out.headers.append('Set-Cookie', setSessionCookie(data.token, body?.remember !== false));
      return out;
    }
    return response;
  });
}
