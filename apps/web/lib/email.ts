// Verification codes by email through Resend's REST API. Off until both variables are set.
export const emailEnabled = () => Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);

export async function sendCodeEmail(to: string, code: string): Promise<boolean> {
  if (!emailEnabled() || !to.includes('@')) return false;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: process.env.MAIL_FROM,
        to,
        subject: 'Mã xác nhận MigrantGuard AI',
        text: `Mã xác nhận của bạn là ${code}. Mã hết hạn sau 10 phút.`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
