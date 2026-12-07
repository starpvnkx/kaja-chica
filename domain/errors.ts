export type DomainErrorCode =
  'INVALID_AMOUNT' | 'INVALID_POCKET_NAME' | 'INVALID_BUDGET' | 'POCKET_NOT_FOUND';

export class DomainError extends Error {
  readonly code: DomainErrorCode;

  constructor(code: DomainErrorCode) {
    super(code);
    this.name = 'DomainError';
    this.code = code;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function isDomainError(error: unknown): error is DomainError {
  return error instanceof DomainError;
}
