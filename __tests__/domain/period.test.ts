import {
  getCurrentPeriod,
  getPreviousPeriod,
  getRecentMonths,
  getRecentMonthsIsoRange,
  isDateInPeriod,
  periodToIsoRange,
} from '@/domain/period';

describe('domain/period', () => {
  describe('monthly strategy', () => {
    it('computes start and exclusive end of a standard month and previous month', () => {
      const current = getCurrentPeriod('monthly', new Date('2026-12-15T14:30:00.000Z'));
      expect(periodToIsoRange(current)).toEqual({
        startIso: '2026-12-01T00:00:00.000Z',
        endIso: '2027-01-01T00:00:00.000Z',
      });

      const previous = getPreviousPeriod('monthly', current);
      expect(periodToIsoRange(previous)).toEqual({
        startIso: '2026-11-01T00:00:00.000Z',
        endIso: '2026-12-01T00:00:00.000Z',
      });
    });

    it('handles year rollover on January previous period and leap years (Feb 29)', () => {
      const jan = getCurrentPeriod('monthly', new Date('2027-01-01T00:00:00.000Z'));
      const decPrev = getPreviousPeriod('monthly', jan);
      expect(periodToIsoRange(decPrev)).toEqual({
        startIso: '2026-12-01T00:00:00.000Z',
        endIso: '2027-01-01T00:00:00.000Z',
      });

      const leapFeb = getCurrentPeriod('monthly', new Date('2028-02-29T23:59:59.000Z'));
      expect(periodToIsoRange(leapFeb)).toEqual({
        startIso: '2028-02-01T00:00:00.000Z',
        endIso: '2028-03-01T00:00:00.000Z',
      });

      const march = getCurrentPeriod('monthly', new Date('2024-03-05T10:00:00.000Z'));
      expect(periodToIsoRange(getPreviousPeriod('monthly', march))).toEqual({
        startIso: '2024-02-01T00:00:00.000Z',
        endIso: '2024-03-01T00:00:00.000Z',
      });
    });
  });

  describe('weekly strategy (Monday to Sunday)', () => {
    it('aligns Monday through Sunday including Sunday edge case', () => {
      // 2026-12-07 is Monday; 2026-12-13 is Sunday
      const onMonday = getCurrentPeriod('weekly', new Date('2026-12-07T08:00:00.000Z'));
      const onSunday = getCurrentPeriod('weekly', new Date('2026-12-13T23:59:59.000Z'));
      const expected = {
        startIso: '2026-12-07T00:00:00.000Z',
        endIso: '2026-12-14T00:00:00.000Z',
      };

      expect(periodToIsoRange(onMonday)).toEqual(expected);
      expect(periodToIsoRange(onSunday)).toEqual(expected);

      const prevWeek = getPreviousPeriod('weekly', onMonday);
      expect(periodToIsoRange(prevWeek)).toEqual({
        startIso: '2026-11-30T00:00:00.000Z',
        endIso: '2026-12-07T00:00:00.000Z',
      });
    });

    it('handles year boundary weeks cleanly', () => {
      // 2026-12-31 is Thursday -> week runs Mon Dec 28, 2026 to Mon Jan 4, 2027
      const range = getCurrentPeriod('weekly', new Date('2026-12-31T12:00:00.000Z'));
      expect(periodToIsoRange(range)).toEqual({
        startIso: '2026-12-28T00:00:00.000Z',
        endIso: '2027-01-04T00:00:00.000Z',
      });
    });
  });

  describe('biweekly strategy (1-15 and 16-end of month)', () => {
    it('handles first half (days 1-15) and previous second half across month/year', () => {
      const firstHalf = getCurrentPeriod('biweekly', new Date('2027-01-10T12:00:00.000Z'));
      expect(periodToIsoRange(firstHalf)).toEqual({
        startIso: '2027-01-01T00:00:00.000Z',
        endIso: '2027-01-16T00:00:00.000Z',
      });

      const prevHalf = getPreviousPeriod('biweekly', firstHalf);
      expect(periodToIsoRange(prevHalf)).toEqual({
        startIso: '2026-12-16T00:00:00.000Z',
        endIso: '2027-01-01T00:00:00.000Z',
      });
    });

    it('handles second half (days 16-end) including leap-year February', () => {
      const secondHalf = getCurrentPeriod('biweekly', new Date('2028-02-29T20:00:00.000Z'));
      expect(periodToIsoRange(secondHalf)).toEqual({
        startIso: '2028-02-16T00:00:00.000Z',
        endIso: '2028-03-01T00:00:00.000Z',
      });

      const prevHalf = getPreviousPeriod('biweekly', secondHalf);
      expect(periodToIsoRange(prevHalf)).toEqual({
        startIso: '2028-02-01T00:00:00.000Z',
        endIso: '2028-02-16T00:00:00.000Z',
      });
    });
  });

  describe('isDateInPeriod & default now', () => {
    it('treats start as inclusive and end as exclusive', () => {
      const range = getCurrentPeriod('monthly', new Date('2026-12-10T00:00:00.000Z'));
      expect(isDateInPeriod(new Date('2026-12-01T00:00:00.000Z'), range)).toBe(true);
      expect(isDateInPeriod(new Date('2026-12-31T23:59:59.999Z'), range)).toBe(true);
      expect(isDateInPeriod(new Date('2027-01-01T00:00:00.000Z'), range)).toBe(false);
      expect(isDateInPeriod(new Date('2026-11-30T23:59:59.999Z'), range)).toBe(false);
    });

    it('supports calling getCurrentPeriod with default now argument', () => {
      const range = getCurrentPeriod('monthly');
      expect(isDateInPeriod(new Date(), range)).toBe(true);
    });
  });

  describe('getRecentMonths & getRecentMonthsIsoRange', () => {
    it('returns the last 6 consecutive UTC months crossing a year boundary', () => {
      const months = getRecentMonths(6, new Date('2026-03-15T12:00:00.000Z'));
      expect(months.map((m) => m.key)).toEqual([
        '2025-10',
        '2025-11',
        '2025-12',
        '2026-01',
        '2026-02',
        '2026-03',
      ]);

      expect(getRecentMonthsIsoRange(6, new Date('2026-03-15T12:00:00.000Z'))).toEqual({
        startIso: '2025-10-01T00:00:00.000Z',
        endIso: '2026-04-01T00:00:00.000Z',
      });
    });

    it('handles non-positive counts and default now argument cleanly', () => {
      const now = new Date('2026-12-10T10:00:00.000Z');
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
