import {
  getCurrentPeriod,
  getPreviousPeriod,
  getRecentMonths,
  getRecentMonthsIsoRange,
  isDateInPeriod,
  periodToIsoRange,
} from '@/domain/period';

function localDate(year: number, monthIndex: number, day: number, hour = 0, minute = 0): Date {
  return new Date(year, monthIndex, day, hour, minute, 0, 0);
}

describe('domain/period (local midnight boundaries)', () => {
  describe('weekly strategy (Monday 00:00 -> next Monday 00:00 local time)', () => {
    it('computes Monday-to-Sunday window for a mid-week local date', () => {
      // Wednesday, Dec 9, 2026 at 14:30 local
      const wed = localDate(2026, 11, 9, 14, 30);
      const current = getCurrentPeriod('weekly', wed);

      expect(current.start).toEqual(localDate(2026, 11, 7, 0, 0)); // Monday Dec 7 00:00 local
      expect(current.end).toEqual(localDate(2026, 11, 14, 0, 0)); // Monday Dec 14 00:00 local
      expect(current.start.getDay()).toBe(1);
      expect(current.end.getDay()).toBe(1);
    });

    it('keeps late Sunday evening (23:59 local) inside the current week', () => {
      const sunNight = new Date(2026, 11, 13, 23, 59, 59, 999);
      const current = getCurrentPeriod('weekly', sunNight);

      expect(current.start).toEqual(localDate(2026, 11, 7, 0, 0));
      expect(current.end).toEqual(localDate(2026, 11, 14, 0, 0));
      expect(isDateInPeriod(sunNight, current)).toBe(true);
    });

    it('resets at Monday 00:00 local time and handles year rollover on previous week', () => {
      const monNewYear = localDate(2027, 0, 4, 0, 0); // Monday Jan 4, 2027
      const current = getCurrentPeriod('weekly', monNewYear);
      expect(current.start).toEqual(localDate(2027, 0, 4, 0, 0));
      expect(current.end).toEqual(localDate(2027, 0, 11, 0, 0));

      const previous = getPreviousPeriod('weekly', current);
      expect(previous.start).toEqual(localDate(2026, 11, 28, 0, 0));
      expect(previous.end).toEqual(localDate(2027, 0, 4, 0, 0));
    });
  });

  describe('monthly strategy (1st 00:00 local time)', () => {
    it('computes month boundaries and rolls over cleanly across December -> January', () => {
      const jan = getCurrentPeriod('monthly', localDate(2027, 0, 15, 22, 0));
      expect(jan.start).toEqual(localDate(2027, 0, 1, 0, 0));
      expect(jan.end).toEqual(localDate(2027, 1, 1, 0, 0));

      const dec = getPreviousPeriod('monthly', jan);
      expect(dec.start).toEqual(localDate(2026, 11, 1, 0, 0));
      expect(dec.end).toEqual(localDate(2027, 0, 1, 0, 0));
    });

    it('handles leap year February (2028) and non-leap year February (2027)', () => {
      const leapFeb = getCurrentPeriod('monthly', localDate(2028, 1, 29, 23, 0));
      expect(leapFeb.start).toEqual(localDate(2028, 1, 1, 0, 0));
      expect(leapFeb.end).toEqual(localDate(2028, 2, 1, 0, 0));

      const normalFeb = getCurrentPeriod('monthly', localDate(2027, 1, 28, 23, 0));
      expect(normalFeb.start).toEqual(localDate(2027, 1, 1, 0, 0));
      expect(normalFeb.end).toEqual(localDate(2027, 2, 1, 0, 0));
    });
  });

  describe('biweekly strategy (1-15 and 16-end local midnight)', () => {
    it('handles first half (days 1-15) and rolls back to previous month second half', () => {
      const firstHalf = getCurrentPeriod('biweekly', localDate(2027, 0, 10, 18, 0));
      expect(firstHalf.start).toEqual(localDate(2027, 0, 1, 0, 0));
      expect(firstHalf.end).toEqual(localDate(2027, 0, 16, 0, 0));

      const prevHalf = getPreviousPeriod('biweekly', firstHalf);
      expect(prevHalf.start).toEqual(localDate(2026, 11, 16, 0, 0));
      expect(prevHalf.end).toEqual(localDate(2027, 0, 1, 0, 0));
    });

    it('handles second half (days 16-end) including leap-year February', () => {
      const secondHalf = getCurrentPeriod('biweekly', localDate(2028, 1, 29, 20, 0));
      expect(secondHalf.start).toEqual(localDate(2028, 1, 16, 0, 0));
      expect(secondHalf.end).toEqual(localDate(2028, 2, 1, 0, 0));

      const prevHalf = getPreviousPeriod('biweekly', secondHalf);
      expect(prevHalf.start).toEqual(localDate(2028, 1, 1, 0, 0));
      expect(prevHalf.end).toEqual(localDate(2028, 1, 16, 0, 0));
    });
  });

  describe('isDateInPeriod, periodToIsoRange & default now', () => {
    it('treats start as inclusive and end as exclusive', () => {
      const range = getCurrentPeriod('monthly', localDate(2026, 11, 10));
      expect(isDateInPeriod(localDate(2026, 11, 1, 0, 0), range)).toBe(true);
      expect(isDateInPeriod(new Date(2026, 11, 31, 23, 59, 59, 999), range)).toBe(true);
      expect(isDateInPeriod(localDate(2027, 0, 1, 0, 0), range)).toBe(false);
      expect(isDateInPeriod(new Date(2026, 10, 30, 23, 59, 59, 999), range)).toBe(false);
      expect(periodToIsoRange(range)).toEqual({
        startIso: range.start.toISOString(),
        endIso: range.end.toISOString(),
      });
    });

    it('supports calling getCurrentPeriod with default now argument', () => {
      const range = getCurrentPeriod('monthly');
      expect(isDateInPeriod(new Date(), range)).toBe(true);
    });
  });

  describe('getRecentMonths & getRecentMonthsIsoRange', () => {
    it('returns the last 6 consecutive local months crossing a year boundary', () => {
      const refDate = localDate(2026, 2, 15, 12, 0);
      const months = getRecentMonths(6, refDate);
      expect(months.map((m) => m.key)).toEqual([
        '2025-10',
        '2025-11',
        '2025-12',
        '2026-01',
        '2026-02',
        '2026-03',
      ]);

      expect(getRecentMonthsIsoRange(6, refDate)).toEqual({
        startIso: localDate(2025, 9, 1, 0, 0).toISOString(),
        endIso: localDate(2026, 3, 1, 0, 0).toISOString(),
      });
    });

    it('handles non-positive counts and default now argument cleanly', () => {
      const now = localDate(2026, 11, 10, 10, 0);
      expect(getRecentMonths(0, now)).toEqual([]);
      expect(getRecentMonths(-3, now)).toEqual([]);
      expect(getRecentMonthsIsoRange(0, now)).toEqual({
        startIso: now.toISOString(),
        endIso: now.toISOString(),
      });
      expect(getRecentMonths(6)).toHaveLength(6);
      expect(getRecentMonthsIsoRange(6).startIso < getRecentMonthsIsoRange(6).endIso).toBe(true);
    });
  });
});
