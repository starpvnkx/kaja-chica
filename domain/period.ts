import type { PeriodType } from './types';

export interface PeriodRange {
  readonly start: Date;
  readonly end: Date;
}

export interface PeriodIsoRange {
  readonly startIso: string;
  readonly endIso: string;
}

export interface PeriodStrategy {
  current(now: Date): PeriodRange;
  previous(period: PeriodRange): PeriodRange;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DAYS_PER_WEEK = 7;

const weeklyStrategy: PeriodStrategy = {
  current(now: Date): PeriodRange {
    const utcDay = now.getUTCDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
    const daysSinceMonday = (utcDay + 6) % 7;
    const startOfTodayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const startMs = startOfTodayUtc - daysSinceMonday * MS_PER_DAY;
    const endMs = startMs + DAYS_PER_WEEK * MS_PER_DAY;

    return {
      start: new Date(startMs),
      end: new Date(endMs),
    };
  },

  previous(period: PeriodRange): PeriodRange {
    const endMs = period.start.getTime();
    const startMs = endMs - DAYS_PER_WEEK * MS_PER_DAY;
    return {
      start: new Date(startMs),
      end: new Date(endMs),
    };
  },
};

const BIWEEKLY_SPLIT_DAY = 16;

const biweeklyStrategy: PeriodStrategy = {
  current(now: Date): PeriodRange {
    const year = now.getUTCFullYear();
    const month = now.getUTCMonth();
    const day = now.getUTCDate();

    if (day < BIWEEKLY_SPLIT_DAY) {
      return {
        start: new Date(Date.UTC(year, month, 1, 0, 0, 0, 0)),
        end: new Date(Date.UTC(year, month, BIWEEKLY_SPLIT_DAY, 0, 0, 0, 0)),
      };
    }

    return {
      start: new Date(Date.UTC(year, month, BIWEEKLY_SPLIT_DAY, 0, 0, 0, 0)),
      end: new Date(Date.UTC(year, month + 1, 1, 0, 0, 0, 0)),
    };
  },

  previous(period: PeriodRange): PeriodRange {
    const year = period.start.getUTCFullYear();
    const month = period.start.getUTCMonth();
    const startDay = period.start.getUTCDate();

    if (startDay < BIWEEKLY_SPLIT_DAY) {
      return {
        start: new Date(Date.UTC(year, month - 1, BIWEEKLY_SPLIT_DAY, 0, 0, 0, 0)),
        end: new Date(Date.UTC(year, month, 1, 0, 0, 0, 0)),
      };
    }

    return {
      start: new Date(Date.UTC(year, month, 1, 0, 0, 0, 0)),
      end: new Date(Date.UTC(year, month, BIWEEKLY_SPLIT_DAY, 0, 0, 0, 0)),
    };
  },
};

const monthlyStrategy: PeriodStrategy = {
  current(now: Date): PeriodRange {
    const year = now.getUTCFullYear();
    const month = now.getUTCMonth();
    return {
      start: new Date(Date.UTC(year, month, 1, 0, 0, 0, 0)),
      end: new Date(Date.UTC(year, month + 1, 1, 0, 0, 0, 0)),
    };
  },

  previous(period: PeriodRange): PeriodRange {
    const year = period.start.getUTCFullYear();
    const month = period.start.getUTCMonth();
    return {
      start: new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0)),
      end: new Date(Date.UTC(year, month, 1, 0, 0, 0, 0)),
    };
  },
};

export const periodStrategies: Record<PeriodType, PeriodStrategy> = {
  weekly: weeklyStrategy,
  biweekly: biweeklyStrategy,
  monthly: monthlyStrategy,
};

export function getCurrentPeriod(periodType: PeriodType, now: Date = new Date()): PeriodRange {
  return periodStrategies[periodType].current(now);
}

export function getPreviousPeriod(periodType: PeriodType, period: PeriodRange): PeriodRange {
  return periodStrategies[periodType].previous(period);
}

export function isDateInPeriod(date: Date, period: PeriodRange): boolean {
  const time = date.getTime();
  return time >= period.start.getTime() && time < period.end.getTime();
}

export function periodToIsoRange(period: PeriodRange): PeriodIsoRange {
  return {
    startIso: period.start.toISOString(),
    endIso: period.end.toISOString(),
  };
}

export interface MonthBucket {
  readonly key: string;
  readonly year: number;
  readonly monthIndex: number;
  readonly start: Date;
  readonly end: Date;
}

export function getRecentMonths(count: number, now: Date = new Date()): readonly MonthBucket[] {
  if (count <= 0) {
    return [];
  }

  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth();
  const buckets: MonthBucket[] = [];

  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const start = new Date(Date.UTC(currentYear, currentMonth - offset, 1, 0, 0, 0, 0));
    const end = new Date(Date.UTC(currentYear, currentMonth - offset + 1, 1, 0, 0, 0, 0));
    const year = start.getUTCFullYear();
    const monthIndex = start.getUTCMonth();
    const monthStr = String(monthIndex + 1).padStart(2, '0');

    buckets.push({
      key: `${year}-${monthStr}`,
      year,
      monthIndex,
      start,
      end,
    });
  }

  return buckets;
}

export function getRecentMonthsIsoRange(count: number, now: Date = new Date()): PeriodIsoRange {
  const months = getRecentMonths(count, now);
  const first = months[0];
  const last = months[months.length - 1];
  if (!first || !last) {
    const iso = now.toISOString();
    return { startIso: iso, endIso: iso };
  }

  return {
    startIso: first.start.toISOString(),
    endIso: last.end.toISOString(),
  };
}
