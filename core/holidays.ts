import type { GovFeed } from "../api/bankHolidays";
import { addMonths, parseISODate, startOfDay } from "./date";

export type RegionKey = "england-and-wales" | "scotland" | "northern-ireland";
export type RegionTab = "ALL" | "EW" | "SCT" | "NI";

export type Holiday = {
  id: string;
  title: string;
  dateISO: string;
  regions: RegionKey[];
};

function makeId(dateISO: string, title: string) {
  return `${dateISO}__${title}`.toLowerCase();
}

export function seasonForDate(d: Date) {
  const m = d.getMonth() + 1;
  console.log("month", m);
  if (m >= 3 && m <= 5) return "SPRING";
  if (m >= 6 && m <= 8) return "SUMMER";
  if (m >= 9 && m <= 11) return "AUTUMN";
  return "WINTER";
}

export function normalizeFeed(feed: GovFeed): Holiday[] {
  console.log("feed", feed);

  const all: { region: RegionKey; title: string; date: string }[] = [];

  (feed["england-and-wales"].events || []).forEach((e) =>
    all.push({ region: "england-and-wales", title: e.title, date: e.date }),
  );
  (feed.scotland.events || []).forEach((e) =>
    all.push({ region: "scotland", title: e.title, date: e.date }),
  );
  (feed["northern-ireland"].events || []).forEach((e) =>
    all.push({ region: "northern-ireland", title: e.title, date: e.date }),
  );

  const map = new Map<string, Holiday>();

  for (const e of all) {
    const key = makeId(e.date, e.title);
    const existing = map.get(key);
    if (existing) {
      console.log("merging regions for", key, e.region);
      if (!existing.regions.includes(e.region)) existing.regions.push(e.region);
    } else {
      console.log("adding new holiday", key, "Yay, Region...=>", e.region);
      map.set(key, {
        id: key,
        title: e.title,
        dateISO: e.date,
        regions: [e.region],
      });
    }
  }

  return Array.from(map.values());
}

export function withinNext6Months(items: Holiday[], now = new Date()) {
  const start = startOfDay(now);
  const end = startOfDay(addMonths(now, 6));

  return items
    .filter((h) => {
      const d = parseISODate(h.dateISO);
      if (!d) return false;
      const t = startOfDay(d).getTime();
      return t >= start.getTime() && t <= end.getTime();
    })
    .sort((a, b) => {
      const da = parseISODate(a.dateISO)!.getTime();
      const db = parseISODate(b.dateISO)!.getTime();
      return da - db;
    });
}

export function nextFive(items: Holiday[]) {
  return items.slice(0, 5);
}

export function filterByTab(items: Holiday[], tab: RegionTab) {
  if (tab === "ALL") return items;
  const region: RegionKey =
    tab === "EW"
      ? "england-and-wales"
      : tab === "SCT"
        ? "scotland"
        : "northern-ireland";

  return items.filter((h) => h.regions.includes(region));
}
