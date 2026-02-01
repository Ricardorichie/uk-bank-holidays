import { nextFive, normalizeFeed, withinNext6Months } from "../core/holidays";

test("dedupes by date + title and merges regions", () => {
  const feed: any = {
    "england-and-wales": { events: [{ title: "X", date: "2026-02-01" }] },
    scotland: { events: [{ title: "X", date: "2026-02-01" }] },
    "northern-ireland": { events: [] },
  };

  const merged = normalizeFeed(feed);
  expect(merged).toHaveLength(1);
  expect(merged[0].regions.length).toBe(2);
});

test("returns next 5 within time window", () => {
  const feed: any = {
    "england-and-wales": {
      events: Array.from({ length: 10 }).map((_, i) => ({
        title: `H${i}`,
        date: `2026-02-${String(i + 1).padStart(2, "0")}`,
      })),
    },
    scotland: { events: [] },
    "northern-ireland": { events: [] },
  };
  const merged = normalizeFeed(feed);
  const windowed = withinNext6Months(merged, new Date("2026-01-01"));
  const five = nextFive(windowed);
  expect(five).toHaveLength(5);
});
