import {
  AndroidImportance,
  SchedulableTriggerInputTypes,
  cancelScheduledNotificationAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';

import { es } from '@/i18n/es';

export const DEFAULT_REMINDER_TIME = '21:00';
export const DAILY_REMINDER_CHANNEL_ID = 'daily-reminder';
export const DAILY_REMINDER_IDENTIFIER = 'kaja-chica-daily-reminder';

const MINUTES_PER_DAY = 24 * 60;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export interface ParsedReminderTime {
  readonly hour: number;
  readonly minute: number;
}

export function isValidReminderTime(raw: string | undefined): raw is string {
  return typeof raw === 'string' && TIME_PATTERN.test(raw);
}

export function parseReminderTime(raw: string | undefined): ParsedReminderTime {
  if (!isValidReminderTime(raw)) {
    return { hour: 21, minute: 0 };
  }
  const [hourStr = '21', minuteStr = '00'] = raw.split(':');
  return {
    hour: Number(hourStr),
    minute: Number(minuteStr),
  };
}

export function formatReminderTimeValue(hour: number, minute: number): string {
  const safeHour = ((Math.floor(hour) % 24) + 24) % 24;
  const safeMinute = ((Math.floor(minute) % 60) + 60) % 60;
  return `${String(safeHour).padStart(2, '0')}:${String(safeMinute).padStart(2, '0')}`;
}

export function shiftReminderTime(raw: string, deltaMinutes: number): string {
  const { hour, minute } = parseReminderTime(raw);
  const total =
    (((hour * 60 + minute + deltaMinutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return formatReminderTimeValue(Math.floor(total / 60), total % 60);
}

export function formatReminderTimeDisplay(raw: string): string {
  const { hour, minute } = parseReminderTime(raw);
  const suffix = hour >= 12 ? 'p. m.' : 'a. m.';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

export function configureNotificationHandler(): void {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch {
    // Ignore in environments without native notification module
  }
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  await setNotificationChannelAsync(DAILY_REMINDER_CHANNEL_ID, {
    name: es.settings.reminderTitle,
    importance: AndroidImportance.DEFAULT,
    vibrationPattern: [0, 180, 100, 180],
  });
}

export async function requestReminderPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  try {
    await ensureAndroidChannel();
    const existing = await getPermissionsAsync();
    if (existing.status === 'granted') {
      return true;
    }

    const requested = await requestPermissionsAsync();
    return requested.status === 'granted';
  } catch {
    return false;
  }
}

export async function cancelDailyReminder(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    await cancelScheduledNotificationAsync(DAILY_REMINDER_IDENTIFIER);
  } catch {
    // Safe fallback if notification was not scheduled
  }
}

export async function scheduleDailyReminder(timeStr: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  const granted = await requestReminderPermissions();
  if (!granted) {
    return false;
  }

  const { hour, minute } = parseReminderTime(timeStr);

  try {
    await cancelDailyReminder();
    await scheduleNotificationAsync({
      identifier: DAILY_REMINDER_IDENTIFIER,
      content: {
        title: es.settings.reminderNotificationTitle,
        body: es.settings.reminderNotificationBody,
        sound: true,
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        ...(Platform.OS === 'android' ? { channelId: DAILY_REMINDER_CHANNEL_ID } : {}),
      },
    });
    return true;
  } catch {
    return false;
  }
}
