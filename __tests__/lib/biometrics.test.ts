import { BIOMETRIC_LOCK_TIMEOUT_MS, shouldRequireBiometricReauth } from '@/lib/biometrics';

describe('lib/biometrics', () => {
  it('requires re-authentication only after 1 full minute in the background', () => {
    expect(BIOMETRIC_LOCK_TIMEOUT_MS).toBe(60_000);
    expect(shouldRequireBiometricReauth(null, 100_000)).toBe(false);
    expect(shouldRequireBiometricReauth(100_000, 159_999)).toBe(false);
    expect(shouldRequireBiometricReauth(100_000, 160_000)).toBe(true);
    expect(shouldRequireBiometricReauth(100_000, 400_000)).toBe(true);
  });
});
