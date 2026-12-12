import {
  DEFAULT_REMINDER_TIME,
  formatReminderTimeDisplay,
  formatReminderTimeValue,
  isValidReminderTime,
  parseReminderTime,
  shiftReminderTime,
} from '@/lib/notifications';

describe('lib/notifications', () => {
  it('validates and parses HH:MM reminder times with 21:00 fallback', () => {
    expect(DEFAULT_REMINDER_TIME).toBe('21:00');
    expect(isValidReminderTime('21:00')).toBe(true);
    expect(isValidReminderTime('00:05')).toBe(true);
    expect(isValidReminderTime('24:00')).toBe(false);
    expect(isValidReminderTime('9:00')).toBe(false);
    expect(isValidReminderTime(undefined)).toBe(false);

    expect(parseReminderTime('08:30')).toEqual({ hour: 8, minute: 30 });
    expect(parseReminderTime('invalid')).toEqual({ hour: 21, minute: 0 });
  });

  it('formats 24h values, 12h Spanish display labels, and shifts across midnight', () => {
    expect(formatReminderTimeValue(9, 5)).toBe('09:05');
    expect(formatReminderTimeDisplay('21:00')).toBe('9:00 p. m.');
    expect(formatReminderTimeDisplay('00:15')).toBe('12:15 a. m.');
    expect(formatReminderTimeDisplay('12:00')).toBe('12:00 p. m.');
    expect(formatReminderTimeDisplay('08:30')).toBe('8:30 a. m.');

    expect(shiftReminderTime('21:00', 30)).toBe('21:30');
    expect(shiftReminderTime('23:45', 30)).toBe('00:15');
    expect(shiftReminderTime('00:15', -30)).toBe('23:45');
  });
});
