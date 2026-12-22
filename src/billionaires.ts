// Pure helpers for the billionaires bubble chart, ported from the original
// public/javascripts/app.js with the same behaviour. Kept free of DOM, jQuery
// and d3 so they can be unit tested with Node.

// JSONP endpoint served by APIfy (resource 4feb6e3b20612e0001000004).
export const API_URL = 'http://apify.heroku.com/api/billionaires.json';

// Sample data served by this app, in the same shape as the APIfy response.
// The people in it are made up. It is only used with ?source=mock, to test
// the chart while the APIfy source is offline.
export const MOCK_URL = '/data/billionaires.json';

// d3 v2's category20c palette, which d3 7 no longer ships. Kept so countries
// get the same colours as before the upgrade.
export const CATEGORY20C = [
  '#3182bd', '#6baed6', '#9ecae1', '#c6dbef',
  '#e6550d', '#fd8d3c', '#fdae6b', '#fdd0a2',
  '#31a354', '#74c476', '#a1d99b', '#c7e9c0',
  '#756bb1', '#9e9ac8', '#bcbddc', '#dadaeb',
  '#636363', '#969696', '#bdbdbd', '#d9d9d9',
] as const;

export type DataSource = 'live' | 'mock';

export interface Billionaire {
  rank: number | string;
  name: string;
  image?: string;
  country: string;
  networth: string;
  age?: number | string;
}

// Opt-in only: `?source=mock` loads the sample data instead of APIfy.
// Without it the app behaves as before and only asks APIfy.
export function dataSource(search: string): DataSource {
  return new URLSearchParams(search).get('source') === 'mock' ? 'mock' : 'live';
}

// The APIfy API answers with a JSON string wrapped in the JSONP callback,
// which the original code parsed with JSON.parse. The sample data arrives
// already parsed, so a list is accepted as it is.
export function parseBillionaires(payload: unknown): Billionaire[] {
  const data: unknown = typeof payload === 'string' ? JSON.parse(payload) : payload;
  if (!Array.isArray(data)) {
    throw new Error('Unexpected billionaires payload: expected a list');
  }
  return data as Billionaire[];
}

// "$69 B" -> 69: the first number in the text, as `networth.match(/[\d\.]+/)`
// did in the original. 0 when there is none (the original multiplied null).
export function netWorth(networth: string): number {
  const match = networth.match(/[\d.]+/);
  return match ? Number(match[0]) : 0;
}

// Same placement as the original chart: x grows with net worth, y with age,
// and people with no positive age sit on one line near the top.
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
