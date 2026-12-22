// Pure helpers for the billionaires bubble chart. Kept free of DOM, jQuery
// and d3 so they can be unit tested with Node.

// JSONP endpoint served by APIfy (resource 4feb6e3b20612e0001000004).
// apify.heroku.com no longer resolves, so the app falls back to MOCK_URL.
export const API_URL = 'http://apify.heroku.com/api/billionaires.json';

// Sample data served by this app, in the same shape as the APIfy response.
// The people in it are made up; it exists to test the chart offline.
export const MOCK_URL = '/data/billionaires.json';

export type DataSource = 'live' | 'mock';

export interface Billionaire {
  rank: number | string;
  name: string;
  image?: string;
  country: string;
  networth: string;
  age?: number | string;
}

// `?source=mock` shows the sample data without trying the APIfy source.
export function dataSource(search: string): DataSource {
  return new URLSearchParams(search).get('source') === 'mock' ? 'mock' : 'live';
}

// The APIfy API answers with a JSON string wrapped in the JSONP callback, so
// the payload is parsed again here. An already parsed array is accepted too.
export function parseBillionaires(payload: unknown): Billionaire[] {
  const data: unknown = typeof payload === 'string' ? JSON.parse(payload) : payload;
  if (!Array.isArray(data)) {
    throw new Error('Unexpected billionaires payload: expected a list');
  }
  return data.map((item: unknown, index) => {
    if (
      typeof item !== 'object' || item === null ||
      !('name' in item) || !('networth' in item) || !('rank' in item)
    ) {
      throw new Error(`Unexpected billionaire at index ${index}`);
    }
    return item as Billionaire;
  });
}

// "$69 B" -> 69. The first number in the text, or 0 when there is none.
export function netWorth(networth: string): number {
  const match = networth.match(/[\d.]+/);
  const value = match ? Number.parseFloat(match[0]) : Number.NaN;
  return Number.isFinite(value) ? value : 0;
}

// Same placement as the original chart: x grows with net worth, y with age,
// and people with no known age sit on one line near the top.
export function bubblePosition(d: Billionaire): { x: number; y: number } {
  const age = Number(d.age);
  return {
    x: netWorth(d.networth) * 15,
    y: age > 0 ? age * 5 : 50,
  };
}

// The bubble radius is the net worth in billions, as in the original chart.
export function bubbleRadius(d: Billionaire): number {
  return netWorth(d.networth);
}

export function bubbleLabel(d: Billionaire): string {
  return `# ${d.rank}`;
}

export function bubbleTitle(d: Billionaire): string {
  return `# ${d.rank} ${d.name} (${d.networth})`;
}
