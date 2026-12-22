import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import {
  API_URL,
  CATEGORY20C,
  MOCK_URL,
  bubbleLabel,
  bubblePosition,
  bubbleRadius,
  bubbleTitle,
  dataSource,
  netWorth,
  parseBillionaires,
} from '../src/billionaires.ts';

const mockFile = new URL('../public/data/billionaires.json', import.meta.url);
const sample = { rank: 1, name: 'Avery Sample', country: 'Mexico', networth: '$69 B', age: 72 };

describe('dataSource', () => {
  it('uses the live APIfy source unless sample data is asked for', () => {
    assert.equal(dataSource(''), 'live');
    assert.equal(dataSource('?source=live'), 'live');
  });

  it('uses the sample data with ?source=mock', () => {
    assert.equal(dataSource('?source=mock'), 'mock');
  });
});

describe('parseBillionaires', () => {
  it('parses the JSON string the APIfy API returns', () => {
    assert.deepEqual(parseBillionaires(JSON.stringify([sample])), [sample]);
  });

  it('accepts an already parsed list', () => {
    assert.deepEqual(parseBillionaires([sample]), [sample]);
  });

  it('rejects a payload that is not a list', () => {
    assert.throws(() => parseBillionaires('{"error":"not found"}'), /expected a list/);
  });
});

describe('netWorth', () => {
  it('reads the number from the net worth text', () => {
    assert.equal(netWorth('$69 B'), 69);
    assert.equal(netWorth('$24.6 B'), 24.6);
  });

  it('is 0 when there is no number', () => {
    assert.equal(netWorth('n/a'), 0);
  });
});

describe('bubble layout', () => {
  it('places a bubble by net worth and age', () => {
    assert.deepEqual(bubblePosition(sample), { x: 1035, y: 360 });
  });

  it('puts people with an unknown age on one line', () => {
    assert.equal(bubblePosition({ ...sample, age: 0 }).y, 50);
    assert.equal(bubblePosition({ ...sample, age: '' }).y, 50);
    assert.equal(bubblePosition({ ...sample, age: undefined }).y, 50);
  });

  it('sizes and labels a bubble', () => {
    assert.equal(bubbleRadius(sample), 69);
    assert.equal(bubbleLabel(sample), '# 1');
    assert.equal(bubbleTitle(sample), '# 1 Avery Sample ($69 B)');
  });
});

describe('colours', () => {
  it('keeps the 20 colours of d3 v2 category20c', () => {
    assert.equal(CATEGORY20C.length, 20);
    assert.equal(CATEGORY20C[0], '#3182bd');
    assert.equal(CATEGORY20C[19], '#d9d9d9');
  });
});

describe('sample data', () => {
  const data = parseBillionaires(readFileSync(mockFile, 'utf8'));

  it('is served by the app next to the live source', () => {
    assert.equal(MOCK_URL, '/data/billionaires.json');
    assert.match(API_URL, /apify\.heroku\.com\/api\/billionaires\.json$/);
  });

  it('has ranked people with a readable net worth', () => {
    assert.ok(data.length >= 20);
    data.forEach((d, i) => {
      assert.equal(d.rank, i + 1);
      assert.ok(netWorth(d.networth) > 0, `${d.name} has a net worth`);
    });
  });

  it('fits every bubble inside the 1200 pixel chart', () => {
    for (const d of data) {
      const { x, y } = bubblePosition(d);
      assert.ok(x + bubbleRadius(d) <= 1200 && y + bubbleRadius(d) <= 1200, d.name);
    }
  });
});
