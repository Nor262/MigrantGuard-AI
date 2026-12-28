// Three-valued logic: "not enough data" is a value of its own, never null, never 0.
export type Known<T> = { readonly known: true; readonly value: T };
export type Unknown = { readonly known: false; readonly missing: readonly string[] };
export type Maybe<T> = Known<T> | Unknown;

export const INSUFFICIENT_DATA_LABEL = 'Chưa đủ dữ liệu';

export const known = <T>(value: T): Known<T> => ({ known: true, value });
export const unknown = (...missing: string[]): Unknown => ({ known: false, missing });

/** Applies `fn` only when every input is known; otherwise reports everything that is missing. */
export function combine<A, B, R>(a: Maybe<A>, b: Maybe<B>, fn: (a: A, b: B) => R): Maybe<R> {
  if (a.known && b.known) return known(fn(a.value, b.value));
  return unknown(...(a.known ? [] : a.missing), ...(b.known ? [] : b.missing));
}
