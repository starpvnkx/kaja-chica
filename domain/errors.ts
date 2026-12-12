export type DomainErrorCode =
  | 'INVALID_AMOUNT'
  | 'AMOUNT_MUST_BE_POSITIVE'
  | 'INVALID_POCKET_NAME'
  | 'INVALID_BUDGET'
  | 'INVALID_DATE'
  | 'POCKET_NOT_FOUND'
  | 'TRANSACTION_NOT_FOUND'
  | 'DISTRIBUTION_MISMATCH'
  | 'EMPTY_ALLOCATIONS'
  | 'INVALID_RULE_NAME'
  | 'INVALID_RULE_PERCENTS'
  | 'RULE_NOT_FOUND'
  | 'SAME_POCKET_TRANSFER'
  | 'INVALID_BACKUP_FORMAT'
  | 'UNSUPPORTED_BACKUP_VERSION';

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
