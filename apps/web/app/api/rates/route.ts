// Today's exchange rates from a public source, cached; nothing about the user is sent.
import { jsonResponse } from '@/lib/api-helpers';
import { getRates } from '@/lib/rates';
import { defineRoute } from '@/lib/http/route';

export const GET = defineRoute({}, async () => {
  const rates = await getRates();
  return rates ? jsonResponse(rates) : jsonResponse({ error: 'Chưa lấy được tỷ giá.' }, 503);
});
