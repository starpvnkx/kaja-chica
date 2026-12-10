import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

import { es } from '@/i18n/es';

export const BIOMETRIC_LOCK_TIMEOUT_MS = 60_000;

export function shouldRequireBiometricReauth(
  backgroundedAtMs: number | null,
  nowMs: number,
  timeoutMs: number = BIOMETRIC_LOCK_TIMEOUT_MS,
): boolean {
  if (backgroundedAtMs === null) {
    return false;
  }
  return nowMs - backgroundedAtMs >= timeoutMs;
}

export async function checkBiometricAvailability(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) {
      return false;
    }
    return await LocalAuthentication.isEnrolledAsync();
  } catch {
    return false;
  }
}

export async function authenticateWithBiometrics(
  promptMessage: string = es.settings.biometricPrompt,
): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: es.settings.biometricCancel,
      disableDeviceFallback: false,
    });
    return result.success;
  } catch {
    return false;
  }
}
