// The browser keeps its token in memory only. This HttpOnly cookie lets a reload get it back.
import type { NextRequest } from 'next/server';

const NAME = 'mg_session';
const attributes = `Path=/api/auth; HttpOnly; SameSite=Strict${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;

export const readSessionCookie = (req: NextRequest) => req.cookies.get(NAME)?.value ?? null;
/** Without `remember` the cookie goes when the browser closes. */
export const setSessionCookie = (token: string, remember = true) =>
  `${NAME}=${token}; ${remember ? `Max-Age=${60 * 60 * 8}; ` : ''}${attributes}`;
export const clearSessionCookie = () => `${NAME}=; Max-Age=0; ${attributes}`;
