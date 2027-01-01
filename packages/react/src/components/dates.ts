/*
 * Calendar dates, once (system review SF-50): Calendar, Date picker, Date range picker and Time field share the ISO form,
 * the language they are written in and the reading of a typed date. A date is "YYYY-MM-DD" with no time zone, safe in a
 * form and on a server; arithmetic uses local Date objects at noon, which never cross a daylight-saving edge.
 */
import { useSyncExternalStore } from "react";

export const pad = (n: number) => String(n).padStart(2, "0");
export const toIso = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export function fromIso(iso: string | null | undefined): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
  if (!match) return null;
  const date = new Date(+match[1]!, +match[2]! - 1, +match[3]!, 12);
  return toIso(date) === iso ? date : null;
}

const SERVER_LOCALE = "en-US";
const none = () => () => {};
const browserLocale = () => new Intl.DateTimeFormat().resolvedOptions().locale;
/** The language dates are written in: the one given, else the browser's. The server, and the first render over its
 * markup, write en-US, so the two agree; the browser's language follows at once. */
export function useLocale(locale: string | undefined): string {
  const browser = useSyncExternalStore(none, browserLocale, () => SERVER_LOCALE);
  return locale ?? browser;
}

/** Years a calendar counts ahead of the common era. A typed date in any other calendar is read only as ISO. */
const YEARS_AHEAD: Record<string, number> = { gregory: 0, iso8601: 0, buddhist: 543 };
const fold = (text: string) => text.normalize("NFKC").toLocaleLowerCase().replace(/\./g, "");
const words = (text: string) => fold(text).match(/[\p{L}\p{M}]+/gu) ?? [];

/** The locale's words for dates: month names by number, and what else a written date may hold (weekdays, "de", "of"). */
function vocabulary(locale: string) {
  const months = new Map<string, number>(), others = new Set<string>();
  for (const language of [locale, "en-US"]) {
    for (let month = 0; month < 12; month++) for (const width of ["long", "short"] as const) for (const options of [{ month: width }, { day: "numeric", month: width, year: "numeric" }] as const) {
      const date = new Date(2026, month, 5, 12), format = new Intl.DateTimeFormat(language, options);
      const name = format.formatToParts(date).find(part => part.type === "month")?.value ?? "";
      // A month written with its number ("10月", "tháng 10") is read as a number.
      if (/\p{N}/u.test(name)) { for (const word of words(name)) others.add(word); continue; }
      const first = words(name)[0];
      if (!first) continue;
      months.set(first, month + 1);
      // As it stands in a date, where some languages join a word to it (Hebrew's "in October").
      for (const word of words(format.format(date))) if (word.endsWith(first)) months.set(word, month + 1);
    }
    for (let day = 1; day <= 7; day++) for (const width of ["long", "short"] as const)
      for (const part of new Intl.DateTimeFormat(language, { weekday: width, day: "numeric", month: "long", year: "numeric" }).formatToParts(new Date(2026, 5, day, 12)))
        if (part.type === "weekday" || part.type === "literal") for (const word of words(part.value)) others.add(word);
  }
  for (const word of ["st", "nd", "rd", "th"]) others.add(word);
  return { months, others };
}

/**
 * Reads a typed date: ISO ("2026-10-05"), or a day, a month (a number or a name) and a year in the locale's order, so
 * "4/10/2026" is 4 October in British English and April 10 in American. Null for no text, undefined for text that
 * doesn't say all three.
 */
export function parseDate(text: string, locale: string): string | null | undefined {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const iso = fromIso(trimmed);
  if (iso) return toIso(iso);
  const numeric = new Intl.DateTimeFormat(locale, { day: "numeric", month: "numeric", year: "numeric" });
  const ahead = YEARS_AHEAD[numeric.resolvedOptions().calendar];
  if (ahead === undefined) return undefined;
  // The locale's own digits (Arabic, Bengali) as 0 to 9.
  const digits = [...new Intl.NumberFormat(locale, { useGrouping: false, numberingSystem: numeric.resolvedOptions().numberingSystem }).format(9876543210)].reverse();
  const plain = [...trimmed.normalize("NFKC")].map(char => digits.includes(char) ? String(digits.indexOf(char)) : char).join("");
  const { months, others } = vocabulary(locale);
  let month: number | undefined;
  for (const word of words(plain)) {
    const named = months.get(word);
    if (named && month === undefined) month = named;
    // A script without spaces runs its words together ("日金曜日"): each known word is taken out of the run.
    else if ([...others].sort((a, b) => b.length - a.length).reduce((rest, known) => rest.replaceAll(known, ""), others.has(word) ? "" : /^\p{Script=Latin}/u.test(word) ? "?" : word)) return undefined;
  }
  const numbers = plain.match(/\d+/g) ?? [];
  if (numbers.length !== (month === undefined ? 3 : 2) || numbers.some(number => number.length > 4)) return undefined;
  const order = numeric.formatToParts(new Date(2026, 9, 5, 12)).map(part => part.type).filter(type => type === "day" || type === "month" || type === "year")
    .filter(type => type !== "month" || month === undefined);
  // A number of three digits or more is the year wherever it stands; the others keep the locale's order.
  const long = numbers.findIndex(number => number.length > 2);
  if (long >= 0) { order.splice(order.indexOf("year"), 1); order.splice(long, 0, "year"); }
  const read = Object.fromEntries(order.map((type, i) => [type, numbers[i]!])) as Record<"day" | "month" | "year", string>;
  const short = read.year.length <= 2;
  const year = short ? Number(read.year) + (Number(read.year) < 50 ? 2000 : 1900) : Number(read.year) - ahead;
  const date = `${String(year).padStart(4, "0")}-${pad(month ?? Number(read.month))}-${pad(Number(read.day))}`;
  return fromIso(date) ? date : undefined; // a day that doesn't exist (31 April) is no date
}

/** The locale's words for morning and afternoon ("AM" and "PM", "오전" and "오후"). */
export function dayPeriods(locale: string): [am: string, pm: string] {
  const format = new Intl.DateTimeFormat(locale, { hour: "numeric", hourCycle: "h12" });
  const word = (hour: number, fallback: string) => format.formatToParts(new Date(2026, 0, 5, hour)).find(part => part.type === "dayPeriod")?.value ?? fallback;
  return [word(9, "AM"), word(21, "PM")];
}

/** Where the locale writes AM / PM on a 12-hour clock ("9:00 AM", "오전 9:00", "上午9:00"), and what stands between it and the time. */
export function dayPeriodPlace(locale: string): { leads: boolean; gap: string } {
  const parts = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hourCycle: "h12" }).formatToParts(new Date(2026, 0, 5, 9));
  const at = parts.findIndex(part => part.type === "dayPeriod"), leads = at >= 0 && at < parts.findIndex(part => part.type === "hour");
  const between = parts[leads ? at + 1 : at - 1];
  return { leads, gap: between?.type === "literal" ? between.value.replace(/[\u202f\u00a0]/g, " ") : at < 0 ? " " : "" };
}

/** A time of day as the locale writes it on a 12-hour clock ("9:00 AM", "오전 9:00"), with plain spaces. */
export function timeOf12(locale: string, hour: number, minute: number): string {
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hourCycle: "h12" }).format(new Date(2026, 0, 5, hour, minute)).replace(/[\u202f\u00a0]/g, " ");
}
