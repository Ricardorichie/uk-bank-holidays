export type GovHolidayEvent = {
  title: string;
  date: string;
  notes: string;
  bunting: boolean;
};

export type GovFeed = {
  "england-and-wales": { events: GovHolidayEvent[] };
  scotland: { events: GovHolidayEvent[] };
  "northern-ireland": { events: GovHolidayEvent[] };
};

export async function fetchGovBankHolidays(): Promise<GovFeed> {
  const res = await fetch("https://www.gov.uk/bank-holidays.json");
  if (!res.ok) throw new Error(`<<Fetch failed>>: ${res.status}`);
  return res.json();
}
