import {
  API_URL,
  MOCK_URL,
  bubbleLabel,
  bubblePosition,
  bubbleRadius,
  bubbleTitle,
  dataSource,
  parseBillionaires,
  type Billionaire,
} from './billionaires.ts';

const PLACEHOLDER_IMAGE = '/img/placeholder.svg';
const LIVE_TIMEOUT_MS = 8000;

function display(d: Billionaire): void {
  $('.face img').attr('src', d.image || PLACEHOLDER_IMAGE);
  $('.rank .value').text(String(d.rank));
  $('.name').text(d.name);
  $('.country').text(d.country);
  $('.networth').text(d.networth);
}

function bubbleChart(data: Billionaire[]): void {
  const r = 1200;
  const fill = d3.scaleOrdinal<string, string>(d3.schemeTableau10);

  const vis = d3.select('#chart').append('svg')
    .attr('width', r)
    .attr('height', r)
    .attr('class', 'bubble');

  const node = vis.selectAll<SVGGElement, Billionaire>('g.node')
    .data(data)
    .enter()
    .append('g')
    .attr('class', 'node')
    .attr('transform', (d) => {
      const { x, y } = bubblePosition(d);
      return `translate(${x},${y})`;
    });

  node.append('title').text(bubbleTitle);

  node.append('circle')
    .attr('r', bubbleRadius)
    .style('fill', (d) => fill(d.country));

  node.append('text')
    .attr('text-anchor', 'middle')
    .attr('dy', '.3em')
    .text(bubbleLabel);

  node.on('mouseover', (_event: MouseEvent, d: Billionaire) => {
    display(d);
  });
}

function show(payload: unknown): void {
  const data = parseBillionaires(payload);
  if (data.length > 0) {
    display(data[0]!);
  }
  bubbleChart(data);
}

function showMock(reason: string): void {
  $('#source-notice')
    .text(`${reason} Showing sample data with made-up people instead.`)
    .removeClass('d-none');
  $.getJSON(MOCK_URL).done(show);
}

$(() => {
  if (dataSource(window.location.search) === 'mock') {
    showMock('Sample data was asked for with ?source=mock.');
    return;
  }

  // jQuery 4 no longer turns a JSON request with "callback=?" into JSONP,
  // so JSONP is asked for explicitly. A JSONP request only fails through
  // its timeout, which is how an offline APIfy source is noticed.
  $.ajax({ url: API_URL, dataType: 'jsonp', timeout: LIVE_TIMEOUT_MS })
    .done((payload: unknown) => {
      try {
        show(payload);
      } catch {
        showMock('The APIfy billionaires source sent data in an unexpected shape.');
      }
    })
    .fail(() => {
      showMock('The APIfy billionaires source could not be reached.');
    });
});
