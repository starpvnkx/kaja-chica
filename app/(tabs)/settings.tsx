import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  Bell,
  ChevronLeft,
  ChevronRight,
  Coins,
  Download,
  Fingerprint,
  HardDriveDownload,
  Moon,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react-native';
import { ActivityIndicator, Alert, Pressable, ScrollView, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientBackground, Button, Card, SpringPressable, Text } from '@/components/ui';
import { db } from '@/db/client';
import { getDaysSinceLastBackup, isBackupOverdue } from '@/domain/backup';
import type { CurrencyCode } from '@/domain/money';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useBackup } from '@/hooks/useBackup';
import { useBiometricAvailability, useBiometricLockPreference } from '@/hooks/useBiometrics';
import { useCurrencyCode } from '@/hooks/useCurrency';
import { useSetCurrencyCode } from '@/hooks/useCurrencyPreference';
import { useDailyReminder } from '@/hooks/useDailyReminder';
import { useExportCsv } from '@/hooks/useExportCsv';
import { useSetThemePreference } from '@/hooks/useThemePreference';
import { es } from '@/i18n/es';
import { formatShortDay } from '@/lib/date';
import { triggerHaptic } from '@/lib/haptics';
import {
  cancelDailyReminder,
  formatReminderTimeDisplay,
  shiftReminderTime,
} from '@/lib/notifications';
import { COLORS } from '@/lib/theme';
import { resetLocalData } from '@/services/resetLocalData';
import { type ThemePreference, useSettingsStore } from '@/stores/settingsStore';

interface ThemeOption {
  readonly id: ThemePreference;
  readonly label: string;
}

interface CurrencyOption {
  readonly id: CurrencyCode;
  readonly label: string;
}

const THEME_OPTIONS: readonly ThemeOption[] = [
  { id: 'dark', label: es.settings.themeDark },
  { id: 'light', label: es.settings.themeLight },
  { id: 'system', label: es.settings.themeSystem },
];

const CURRENCY_OPTIONS: readonly CurrencyOption[] = [
  { id: 'NIO', label: es.settings.currencyNio },
  { id: 'USD', label: es.settings.currencyUsd },
];

const REMINDER_PRESETS: readonly string[] = ['20:00', '21:00', '22:00'];

function ThemeOptionIcon({ id, color }: { readonly id: ThemePreference; readonly color: string }) {
  switch (id) {
    case 'light':
      return <Sun color={color} size={15} strokeWidth={2} />;
    case 'system':
      return <Smartphone color={color} size={15} strokeWidth={2} />;
    case 'dark':
    default:
      return <Moon color={color} size={15} strokeWidth={2} />;
  }
}

export default function SettingsScreen() {
  const router = useRouter();
  const { isDark, themePreference } = useAppTheme();
  const setThemePreference = useSetThemePreference();
  const currencyCode = useCurrencyCode();
  const setCurrencyCode = useSetCurrencyCode();
  const { exportCsv, isExporting } = useExportCsv();
  const {
    lastBackupAt,
    isExporting: isExportingBackup,
    isImporting: isImportingBackup,
    exportBackup,
    importBackup,
  } = useBackup();
  const backupOverdue = isBackupOverdue(lastBackupAt);
  const daysSinceBackup = getDaysSinceLastBackup(lastBackupAt);
  const { isAvailable: isBiometricAvailable } = useBiometricAvailability();
  const {
    biometricLockEnabled,
    isUpdating: isUpdatingBiometric,
    toggleBiometricLock,
  } = useBiometricLockPreference();
  const {
    reminderEnabled,
    reminderTime,
    isUpdating: isUpdatingReminder,
    toggleReminder,
    updateReminderTime,
  } = useDailyReminder();
  const hydrateSettings = useSettingsStore((state) => state.hydrate);
  const chevronColor = isDark ? `${COLORS.white}66` : `${COLORS.ink}55`;

  const handleResetLocalData = () => {
    Alert.alert(es.settings.resetDataConfirmTitle, es.settings.resetDataConfirmMessage, [
      { text: es.pockets.cancelAction, style: 'cancel' },
      {
        text: es.settings.resetDataConfirmAction,
        style: 'destructive',
        onPress: () => {
          void cancelDailyReminder();
          resetLocalData(db, { resetOnboarding: true });
          hydrateSettings(db);
          triggerHaptic('success');
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-white dark:bg-ink">
      <AmbientBackground />
      <SafeAreaView className="flex-1" edges={['top']}>
        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-5 px-5 pb-28 pt-3"
          showsVerticalScrollIndicator={false}
        >
          <Text accessibilityRole="header" variant="title">
            {es.settings.title}
          </Text>

          <Card className="gap-3.5" variant="glass">
            <View>
              <Text variant="subtitle">{es.settings.appearanceTitle}</Text>
              <Text className="mt-1" tone="muted" variant="caption">
                {es.settings.appearanceDescription}
              </Text>
            </View>

            <View className="flex-row rounded-full border border-ink/10 bg-ink/10 p-1 dark:border-white/15 dark:bg-ink/80">
              {THEME_OPTIONS.map((option) => {
                const isActive = themePreference === option.id;
                const iconColor = isActive
                  ? isDark
                    ? COLORS.ink
                    : COLORS.white
                  : isDark
                    ? `${COLORS.white}B3`
                    : `${COLORS.ink}99`;

                return (
                  <View className="flex-1" key={option.id}>
                    <SpringPressable
                      accessibilityRole="button"
                      accessibilityState={{ selected: isActive }}
                      className={`min-h-[42px] w-full flex-row items-center justify-center gap-1.5 rounded-full px-2 ${isActive ? 'bg-ink dark:bg-white' : 'bg-transparent'}`}
                      haptic="selection"
                      onPress={() => setThemePreference(option.id)}
                      scaleTo={0.95}
                      testID={`theme-option-${option.id}`}
                    >
                      <ThemeOptionIcon color={iconColor} id={option.id} />
                      <Text
                        tone={isActive ? (isDark ? 'onAccent' : 'onPrimary') : 'muted'}
                        variant="caption"
                      >
                        {option.label}
                      </Text>
                    </SpringPressable>
                  </View>
                );
              })}
            </View>
          </Card>

          <Card
            className="flex-row items-center gap-3.5"
            onPress={() => router.push('/rules')}
            testID="settings-rules-card"
            variant="glass"
          >
            <View className="h-10 w-10 items-center justify-center rounded-xl border border-rose/30 bg-rose/15">
              <SlidersHorizontal color={COLORS.rose} size={18} strokeWidth={1.9} />
            </View>
            <View className="flex-1">
              <Text variant="subtitle">{es.settings.rulesTitle}</Text>
              <Text className="mt-0.5" tone="muted" variant="caption">
                {es.settings.rulesDescription}
              </Text>
            </View>
            <ChevronRight color={chevronColor} size={18} strokeWidth={2} />
          </Card>

          <Card className="gap-3.5" variant="glass">
            <View className="flex-row items-start gap-3.5">
              <View className="h-10 w-10 items-center justify-center rounded-xl border border-ink bg-ink dark:border-volt/30 dark:bg-volt/15">
                <Coins color={COLORS.volt} size={18} strokeWidth={1.9} />
              </View>
              <View className="flex-1">
                <Text variant="subtitle">{es.settings.currencyTitle}</Text>
                <Text className="mt-0.5" tone="muted" variant="caption">
                  {es.settings.currencyHint}
                </Text>
              </View>
            </View>

            <View className="flex-row rounded-full border border-ink/10 bg-ink/10 p-1 dark:border-white/15 dark:bg-ink/80">
              {CURRENCY_OPTIONS.map((option) => {
                const isActive = currencyCode === option.id;
                return (
                  <View className="flex-1" key={option.id}>
                    <SpringPressable
                      accessibilityRole="button"
                      accessibilityState={{ selected: isActive }}
                      className={`min-h-[42px] w-full items-center justify-center rounded-full px-2 ${isActive ? 'bg-ink dark:bg-white' : 'bg-transparent'}`}
                      haptic="selection"
                      onPress={() => setCurrencyCode(option.id)}
                      scaleTo={0.95}
                      testID={`currency-option-${option.id}`}
                    >
                      <Text
                        tone={isActive ? (isDark ? 'onAccent' : 'onPrimary') : 'muted'}
                        variant="caption"
                      >
                        {option.label}
                      </Text>
                    </SpringPressable>
                  </View>
                );
              })}
            </View>
          </Card>

          <Card className="gap-3.5" testID="settings-backup-card" variant="glass">
            <View className="flex-row items-start gap-3.5">
              <View className="h-10 w-10 items-center justify-center rounded-xl border border-ink bg-ink dark:border-volt/30 dark:bg-volt/15">
                <HardDriveDownload color={COLORS.volt} size={18} strokeWidth={1.9} />
              </View>
              <View className="flex-1">
                <Text variant="subtitle">{es.settings.backupTitle}</Text>
                <Text className="mt-0.5" tone="muted" variant="caption">
                  {es.settings.backupDescription}
                </Text>
                <Text className="mt-1" tone="muted" variant="caption">
                  {lastBackupAt
                    ? es.settings.backupLastLabel(formatShortDay(lastBackupAt, es.dates))
                    : es.settings.backupNeverLabel}
                </Text>
              </View>
            </View>

            {backupOverdue && daysSinceBackup !== null ? (
              <View
                className="flex-row items-center gap-2.5 rounded-2xl border border-amber/35 bg-amber/15 px-3.5 py-2.5"
                testID="settings-backup-overdue-banner"
              >
                <AlertTriangle color={COLORS.amber} size={16} strokeWidth={2} />
                <Text className="flex-1" tone="warning" variant="caption">
                  {es.settings.backupOverdueBanner(daysSinceBackup)}
                </Text>
              </View>
            ) : null}

            <View className="flex-row gap-2.5">
              <View className="flex-1">
                <Button
                  fullWidth
                  label={es.settings.backupExportAction}
                  leftIcon={
                    <Download
                      color={isDark ? COLORS.ink : COLORS.white}
                      size={16}
                      strokeWidth={2}
                    />
                  }
                  loading={isExportingBackup}
                  onPress={() => void exportBackup()}
                  testID="settings-backup-export-button"
                  variant="primary"
                />
              </View>
              <View className="flex-1">
                <Button
                  fullWidth
                  label={es.settings.backupImportAction}
                  leftIcon={
                    <Upload color={isDark ? COLORS.white : COLORS.ink} size={16} strokeWidth={2} />
                  }
                  loading={isImportingBackup}
                  onPress={() => void importBackup()}
                  testID="settings-backup-import-button"
                  variant="secondary"
                />
              </View>
            </View>
          </Card>

          <Card
            className="flex-row items-center gap-3.5"
            onPress={() => {
              if (!isExporting) {
                void exportCsv();
              }
            }}
            testID="settings-export-csv-card"
            variant="glass"
          >
            <View className="h-10 w-10 items-center justify-center rounded-xl border border-rose/30 bg-rose/15">
              {isExporting ? (
                <ActivityIndicator color={COLORS.rose} size="small" />
              ) : (
                <Download color={COLORS.rose} size={18} strokeWidth={1.9} />
              )}
            </View>
            <View className="flex-1">
              <Text variant="subtitle">{es.settings.exportTitle}</Text>
              <Text className="mt-0.5" tone="muted" variant="caption">
                {es.settings.exportDescription}
              </Text>
            </View>
            <ChevronRight color={chevronColor} size={18} strokeWidth={2} />
          </Card>

          <Card className="gap-3.5" testID="settings-reminder-card" variant="glass">
            <View className="flex-row items-center justify-between gap-3.5">
              <View className="h-10 w-10 items-center justify-center rounded-xl border border-ink bg-ink dark:border-volt/30 dark:bg-volt/15">
                <Bell color={COLORS.volt} size={18} strokeWidth={1.9} />
              </View>
              <View className="flex-1">
                <Text variant="subtitle">{es.settings.reminderTitle}</Text>
                <Text className="mt-0.5" tone="muted" variant="caption">
                  {es.settings.reminderDescription}
                </Text>
              </View>
              <Switch
                accessibilityLabel={es.settings.reminderTitle}
                disabled={isUpdatingReminder}
                onValueChange={(value) => void toggleReminder(value)}
                testID="settings-reminder-switch"
                thumbColor={reminderEnabled ? COLORS.white : isDark ? COLORS.white : COLORS.ink}
                trackColor={{
                  false: isDark ? `${COLORS.white}26` : `${COLORS.ink}22`,
                  true: isDark ? COLORS.rose : COLORS.ink,
                }}
                value={reminderEnabled}
              />
            </View>

            {reminderEnabled ? (
              <View className="gap-3 border-t border-ink/10 pt-3 dark:border-white/10">
                <View className="flex-row items-center justify-between">
                  <Text tone="muted" variant="caption">
                    {es.settings.reminderTimeLabel}
                  </Text>
                  <View className="flex-row items-center gap-1 rounded-full border border-ink/10 bg-white/90 px-1.5 py-1 dark:border-white/15 dark:bg-ink/80">
                    <Pressable
                      accessibilityLabel={es.settings.reminderEarlierA11y}
                      accessibilityRole="button"
                      className="h-8 w-8 items-center justify-center rounded-full active:bg-ink/10 dark:active:bg-white/10"
                      disabled={isUpdatingReminder}
                      onPress={() => void updateReminderTime(shiftReminderTime(reminderTime, -30))}
                      testID="settings-reminder-minus"
                    >
                      <ChevronLeft
                        color={isDark ? COLORS.white : COLORS.ink}
                        size={16}
                        strokeWidth={2}
                      />
                    </Pressable>
                    <Text
                      className="px-2 font-semibold"
                      style={{ fontVariant: ['tabular-nums'] }}
                      testID="settings-reminder-time"
                      variant="caption"
                    >
                      {formatReminderTimeDisplay(reminderTime)}
                    </Text>
                    <Pressable
                      accessibilityLabel={es.settings.reminderLaterA11y}
                      accessibilityRole="button"
                      className="h-8 w-8 items-center justify-center rounded-full active:bg-ink/10 dark:active:bg-white/10"
                      disabled={isUpdatingReminder}
                      onPress={() => void updateReminderTime(shiftReminderTime(reminderTime, 30))}
                      testID="settings-reminder-plus"
                    >
                      <ChevronRight
                        color={isDark ? COLORS.white : COLORS.ink}
                        size={16}
                        strokeWidth={2}
                      />
                    </Pressable>
                  </View>
                </View>

                <View className="flex-row gap-2">
                  {REMINDER_PRESETS.map((preset) => {
                    const isSelected = reminderTime === preset;
                    return (
                      <View className="flex-1" key={preset}>
                        <SpringPressable
                          accessibilityRole="button"
                          accessibilityState={{ selected: isSelected }}
                          className={`min-h-[34px] items-center justify-center rounded-full border px-2 ${
                            isSelected
                              ? 'border-ink bg-ink dark:border-rose dark:bg-rose'
                              : 'border-ink/10 bg-white/80 dark:border-white/15 dark:bg-ink/60'
                          }`}
                          haptic="selection"
                          onPress={() => void updateReminderTime(preset)}
                          scaleTo={0.95}
                          testID={`settings-reminder-preset-${preset}`}
                        >
                          <Text
                            tone={isSelected ? (isDark ? 'onAccent' : 'onPrimary') : 'muted'}
                            variant="caption"
                          >
                            {formatReminderTimeDisplay(preset)}
                          </Text>
                        </SpringPressable>
                      </View>
                    );
                  })}
                </View>
              </View>
            ) : null}
          </Card>

          {isBiometricAvailable ? (
            <Card
              className="flex-row items-center justify-between gap-3.5"
              testID="settings-biometric-card"
              variant="glass"
            >
              <View className="h-10 w-10 items-center justify-center rounded-xl border border-ink bg-ink dark:border-rose/30 dark:bg-rose/15">
                <Fingerprint color={COLORS.rose} size={18} strokeWidth={1.9} />
              </View>
              <View className="flex-1">
                <Text variant="subtitle">{es.settings.biometricTitle}</Text>
                <Text className="mt-0.5" tone="muted" variant="caption">
                  {es.settings.biometricDescription}
                </Text>
              </View>
              <Switch
                accessibilityLabel={es.settings.biometricTitle}
                disabled={isUpdatingBiometric}
                onValueChange={(value) => void toggleBiometricLock(value)}
                testID="settings-biometric-switch"
                thumbColor={
                  biometricLockEnabled ? COLORS.white : isDark ? COLORS.white : COLORS.ink
                }
                trackColor={{
                  false: isDark ? `${COLORS.white}26` : `${COLORS.ink}22`,
                  true: isDark ? COLORS.rose : COLORS.ink,
                }}
                value={biometricLockEnabled}
              />
            </Card>
          ) : null}

          <Card className="flex-row items-start gap-3.5" variant="glass">
            <View className="h-10 w-10 items-center justify-center rounded-xl border border-ink/15 bg-white dark:border-white/20 dark:bg-white/10">
              <ShieldCheck color={isDark ? COLORS.white : COLORS.ink} size={18} strokeWidth={1.9} />
            </View>
            <View className="flex-1">
              <Text variant="subtitle">{es.settings.privacyTitle}</Text>
              <Text className="mt-1" tone="muted" variant="caption">
                {es.settings.privacyDescription}
              </Text>
            </View>
          </Card>

          <Card
            className="flex-row items-center gap-3.5"
            onPress={handleResetLocalData}
            testID="settings-reset-data-card"
            variant="glass"
          >
            <View className="h-10 w-10 items-center justify-center rounded-xl border border-flame/35 bg-flame/15">
              <Trash2 color={COLORS.flame} size={18} strokeWidth={1.9} />
            </View>
            <View className="flex-1">
              <Text tone="danger" variant="subtitle">
                {es.settings.resetDataTitle}
              </Text>
              <Text className="mt-0.5" tone="muted" variant="caption">
                {es.settings.resetDataDescription}
              </Text>
            </View>
            <ChevronRight color={COLORS.flame} size={18} strokeWidth={2} />
          </Card>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
