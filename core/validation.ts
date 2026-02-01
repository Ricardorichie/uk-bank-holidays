import { addMonths, parseISODate, startOfDay } from "./date";

export function validateTitle(title: string) {
  if (!title.trim()) return "Title cannot be empty.";
  return null;
}

export function validateDateWithinWindow(dateISO: string, now = new Date()) {
  const d = parseISODate(dateISO);
  if (!d) return "Date must be in YYYY-MM-DD format.";

  const start = startOfDay(now);
  const end = startOfDay(addMonths(now, 6));

  const t = startOfDay(d).getTime();
  if (t < start.getTime() || t > end.getTime()) {
    return "Date must be within the next 6 months.";
  }
  return null;
}
