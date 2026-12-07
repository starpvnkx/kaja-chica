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
