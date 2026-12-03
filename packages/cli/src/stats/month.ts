// Calendar months in UTC: the period a stats video covers, and the months before it for charts.

export type Month = {
  /** "2026-11" */
  id: string;
  year: number;
  /** 1-12 */
  month: number;
  /** First instant of the month (ms). */
  start: number;
  /** First instant of the next month (ms), exclusive. */
  end: number;
  /** "2026-11-01" */
  firstDay: string;
  /** "2026-11-30" */
  lastDay: string;
  /** "Nov" */
  short: string;
  /** "November 2026" */
  long: string;
};

const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function month(year: number, m: number): Month {
  const start = Date.UTC(year, m - 1, 1);
  const end = Date.UTC(year, m, 1);
  const d = new Date(start);
  const y = d.getUTCFullYear();
  const mm = d.getUTCMonth() + 1;
  const pad = (n: number) => String(n).padStart(2, "0");
  const lastDay = new Date(end - 86_400_000);
  return {
    id: `${y}-${pad(mm)}`,
    year: y,
    month: mm,
    start,
    end,
    firstDay: `${y}-${pad(mm)}-01`,
    lastDay: `${y}-${pad(mm)}-${pad(lastDay.getUTCDate())}`,
    short: SHORT[mm - 1]!,
    long: `${LONG[mm - 1]} ${y}`,
  };
}

/** Parses "YYYY-MM"; throws on anything else, or on a month that has not ended yet. */
export function parseMonth(text: string, now = new Date()): Month {
  const match = /^(\d{4})-(\d{2})$/.exec(text.trim());
  const m = match ? Number(match[2]) : 0;
  if (!match || m < 1 || m > 12) throw new Error(`--month must look like 2026-11 (got "${text}").`);
  const result = month(Number(match[1]), m);
  if (result.start > now.getTime()) throw new Error(`${result.long} has not started yet.`);
  return result;
}

/** The last full month before `now`. */
export function previousMonth(now = new Date()): Month {
  return month(now.getUTCFullYear(), now.getUTCMonth());
}

/** `count` months ending with `last`, oldest first. */
export function monthsEnding(last: Month, count: number): Month[] {
  return Array.from({ length: count }, (_, i) => month(last.year, last.month - (count - 1 - i)));
}

/** True when the month has not ended (numbers are partial). */
export const isPartial = (m: Month, now = new Date()) => m.end > now.getTime();
