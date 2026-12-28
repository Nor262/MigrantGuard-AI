/** A broken business rule. `code` is stable and safe to branch on; `message` is for people. */
export class DomainError extends Error {
  constructor(
    readonly code:
      | 'CURRENCY_MISMATCH'
      | 'NOT_AN_INTEGER_AMOUNT'
      | 'GRANT_NOT_ACTIVE'
      | 'GRANT_EXPIRED'
      | 'NOTHING_TO_SHARE',
    message: string,
  ) {
    super(message);
    this.name = 'DomainError';
  }
}
