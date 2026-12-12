import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { db } from '@/db/client';
import { es } from '@/i18n/es';
import { triggerHaptic } from '@/lib/haptics';
import { cancelDailyReminder, scheduleDailyReminder } from '@/lib/notifications';
import { useSettingsStore } from '@/stores/settingsStore';

export function useDailyReminder() {
  const reminderEnabled = useSettingsStore((state) => state.reminderEnabled);
  const reminderTime = useSettingsStore((state) => state.reminderTime);
  const setReminderEnabled = useSettingsStore((state) => state.setReminderEnabled);
  const setReminderTime = useSettingsStore((state) => state.setReminderTime);
  const [isUpdating, setIsUpdating] = useState(false);

  const toggleReminder = useCallback(
    async (nextEnabled: boolean) => {
      if (isUpdating) {
        return;
      }

      setIsUpdating(true);
      try {
        if (!nextEnabled) {
          await cancelDailyReminder();
          setReminderEnabled(db, false);
          triggerHaptic('selection');
          return;
        }

        const scheduled = await scheduleDailyReminder(reminderTime);
        if (!scheduled) {
          Alert.alert(
            es.settings.reminderPermissionDeniedTitle,
            es.settings.reminderPermissionDeniedMessage,
          );
          return;
        }

        setReminderEnabled(db, true);
        triggerHaptic('success');
      } finally {
        setIsUpdating(false);
      }
    },
    [isUpdating, reminderTime, setReminderEnabled],
  );

  const updateReminderTime = useCallback(
    async (nextTime: string) => {
      if (isUpdating) {
        return;
      }

      setIsUpdating(true);
      try {
        setReminderTime(db, nextTime);
        triggerHaptic('selection');
        if (reminderEnabled) {
          await scheduleDailyReminder(nextTime);
        }
      } finally {
        setIsUpdating(false);
      }
    },
    [isUpdating, reminderEnabled, setReminderTime],
  );

  return {
    reminderEnabled,
    reminderTime,
    isUpdating,
    toggleReminder,
    updateReminderTime,
  };
}
