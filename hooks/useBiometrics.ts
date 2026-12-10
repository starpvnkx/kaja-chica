import { useCallback, useEffect, useState } from 'react';

import { db } from '@/db/client';
import { es } from '@/i18n/es';
import { authenticateWithBiometrics, checkBiometricAvailability } from '@/lib/biometrics';
import { triggerHaptic } from '@/lib/haptics';
import { useSettingsStore } from '@/stores/settingsStore';

export function useBiometricAvailability(): {
  readonly isAvailable: boolean;
  readonly isChecking: boolean;
} {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    let active = true;
    void checkBiometricAvailability().then((available) => {
      if (active) {
        setIsAvailable(available);
        setIsChecking(false);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return { isAvailable, isChecking };
}

export function useBiometricLockPreference() {
  const biometricLockEnabled = useSettingsStore((state) => state.biometricLockEnabled);
  const setBiometricLockEnabled = useSettingsStore((state) => state.setBiometricLockEnabled);
  const [isUpdating, setIsUpdating] = useState(false);

  const toggleBiometricLock = useCallback(
    async (nextEnabled: boolean) => {
      if (isUpdating) {
        return;
      }

      if (!nextEnabled) {
        setBiometricLockEnabled(db, false);
        triggerHaptic('selection');
        return;
      }

      setIsUpdating(true);
      try {
        const verified = await authenticateWithBiometrics(es.settings.biometricEnablePrompt);
        if (verified) {
          setBiometricLockEnabled(db, true);
          triggerHaptic('success');
        }
      } finally {
        setIsUpdating(false);
      }
    },
    [isUpdating, setBiometricLockEnabled],
  );

  return {
    biometricLockEnabled,
    isUpdating,
    toggleBiometricLock,
  };
}
