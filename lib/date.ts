const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function nowIso(): string {
  return new Date().toISOString();
}

export interface DateRangeIso {
  readonly startIso: string;
  readonly endIso: string;
}

export function getCurrentMonthRangeIso(reference: Date = new Date()): DateRangeIso {
  const year = reference.getUTCFullYear();
  const month = reference.getUTCMonth();
  const start = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, month + 1, 1, 0, 0, 0, 0));

  return {
    startIso: start.toISOString(),
    endIso: end.toISOString(),
  };
}

export function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function shiftDaysIso(iso: string, deltaDays: number): string {
  const parsed = new Date(iso);
  const shifted = new Date(parsed.getTime() + deltaDays * MS_PER_DAY);
  return shifted.toISOString();
}

export function formatShortDay(
  iso: string,
  labels: { readonly today: string; readonly yesterday: string },
  now: Date = new Date(),
): string {
  const date = new Date(iso);
  if (isSameLocalDay(date, now)) {
    return labels.today;
  }

  const yesterday = new Date(now.getTime() - MS_PER_DAY);
  if (isSameLocalDay(date, yesterday)) {
    return labels.yesterday;
  }

  return new Intl.DateTimeFormat('es-NI', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function formatRelativeDate(
  iso: string,
  labels: { readonly today: string; readonly yesterday: string },
  now: Date = new Date(),
): string {
  const date = new Date(iso);
  const dayLabel = formatShortDay(iso, labels, now);
  const timeLabel = new Intl.DateTimeFormat('es-NI', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);

  return `${dayLabel} · ${timeLabel}`;
}
