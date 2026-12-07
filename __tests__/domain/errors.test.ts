import { DomainError, isDomainError } from '@/domain/errors';

describe('domain/errors', () => {
  it('creates a DomainError with the expected code and prototype chain', () => {
    const error = new DomainError('INVALID_AMOUNT');

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(DomainError);
    expect(error.name).toBe('DomainError');
    expect(error.code).toBe('INVALID_AMOUNT');
    expect(error.message).toBe('INVALID_AMOUNT');
  });

  it('identifies DomainError instances via isDomainError', () => {
    expect(isDomainError(new DomainError('INVALID_AMOUNT'))).toBe(true);
    expect(isDomainError(new Error('generic'))).toBe(false);
    expect(isDomainError('INVALID_AMOUNT')).toBe(false);
    expect(isDomainError(null)).toBe(false);
  });
});
