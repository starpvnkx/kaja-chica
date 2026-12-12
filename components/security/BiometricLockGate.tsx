import { Fingerprint } from 'lucide-react-native';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientBackground, BrandMark, Button, Text } from '@/components/ui';
import { es } from '@/i18n/es';
import { authenticateWithBiometrics, shouldRequireBiometricReauth } from '@/lib/biometrics';
import { triggerHaptic } from '@/lib/haptics';
import { COLORS } from '@/lib/theme';
import { useSettingsStore } from '@/stores/settingsStore';

export interface BiometricLockGateProps {
  readonly children: ReactNode;
}

export function BiometricLockGate({ children }: BiometricLockGateProps) {
  const biometricLockEnabled = useSettingsStore((state) => state.biometricLockEnabled);
  const [isLocked, setIsLocked] = useState<boolean>(() => biometricLockEnabled);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const backgroundedAtRef = useRef<number | null>(null);
  const appStateRef = useRef<AppStateStatus>((AppState.currentState ?? 'active') as AppStateStatus);
  const authenticatingRef = useRef(false);

  const requestUnlock = useCallback(async () => {
    if (authenticatingRef.current) {
      return;
    }

    authenticatingRef.current = true;
    setIsAuthenticating(true);
    setAuthError(null);
    try {
      const success = await authenticateWithBiometrics(es.settings.biometricPrompt);
      if (success) {
        triggerHaptic('success');
        setIsLocked(false);
      } else {
        setAuthError(es.security.authFailed);
      }
    } finally {
      authenticatingRef.current = false;
      setIsAuthenticating(false);
    }
  }, []);

  useEffect(() => {
    if (!biometricLockEnabled || !isLocked) {
      return;
    }

    let cancelled = false;
    void authenticateWithBiometrics(es.settings.biometricPrompt).then((success) => {
      if (cancelled) {
        return;
      }
      if (success) {
        triggerHaptic('success');
        setIsLocked(false);
        setAuthError(null);
      } else {
        setAuthError(es.security.authFailed);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [biometricLockEnabled, isLocked]);

  useEffect(() => {
    if (!biometricLockEnabled) {
      backgroundedAtRef.current = null;
      return;
    }

    const subscription = AppState.addEventListener('change', (nextState) => {
      const previousState = appStateRef.current;
      appStateRef.current = nextState;

      if (nextState === 'background' || nextState === 'inactive') {
        if (backgroundedAtRef.current === null) {
          backgroundedAtRef.current = Date.now();
        }
        return;
      }

      if (nextState === 'active' && previousState !== 'active') {
        const shouldLock = shouldRequireBiometricReauth(backgroundedAtRef.current, Date.now());
        backgroundedAtRef.current = null;

        if (shouldLock) {
          setAuthError(null);
          setIsLocked(true);
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, [biometricLockEnabled]);

  if (!biometricLockEnabled || !isLocked) {
    return <>{children}</>;
  }

  return (
    <View className="flex-1 bg-white dark:bg-ink" testID="biometric-lock-screen">
      <AmbientBackground />
      <SafeAreaView className="flex-1 items-center justify-between px-6 py-10">
        <View className="flex-row items-center gap-2.5">
          <BrandMark size={30} />
          <View className="flex-row items-baseline">
            <Text className="text-2xl font-bold tracking-tight" variant="title">
              {es.app.brandName}
            </Text>
            <Text className="text-2xl font-bold" tone="accent" variant="title">
              {es.app.brandDot}
            </Text>
          </View>
        </View>

        <View className="items-center gap-4">
          <View className="h-20 w-20 items-center justify-center rounded-3xl border border-ink bg-ink dark:border-rose/35 dark:bg-rose/15">
            <Fingerprint color={COLORS.rose} size={38} strokeWidth={1.8} />
          </View>
          <Text className="text-center" variant="title">
            {es.security.lockedTitle}
          </Text>
          <Text className="text-center" tone="muted" variant="body">
            {es.security.lockedSubtitle}
          </Text>
          {authError ? (
            <Text className="text-center" tone="danger" variant="caption">
              {authError}
            </Text>
          ) : null}
        </View>

        <View className="w-full">
          <Button
            fullWidth
            label={es.security.unlockAction}
            loading={isAuthenticating}
            onPress={() => void requestUnlock()}
            size="lg"
            testID="biometric-unlock-button"
            variant="primary"
          />
        </View>
      </SafeAreaView>
    </View>
  );
}
