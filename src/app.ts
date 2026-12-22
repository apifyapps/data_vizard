import {
  API_URL,
  CATEGORY20C,
  MOCK_URL,
  bubbleLabel,
  bubblePosition,
  bubbleRadius,
  bubbleTitle,
  dataSource,
  parseBillionaires,
  type Billionaire,
} from './billionaires.ts';

function display(d: Billionaire): void {
  $('.face img').attr('src', d.image as string);
  $('.rank .value').html(String(d.rank));
  $('.name').html(d.name);
  $('.country').html(d.country);
  $('.networth').html(d.networth);
}

function bubbleChart(data: Billionaire[]): void {
  const r = 1200;
  const fill = d3.scaleOrdinal<string, string>(CATEGORY20C);

  const vis = d3.select('#chart').append('svg')
    .attr('width', r)
    .attr('height', r)
    .attr('class', 'bubble');

  d3.select('body')
    .append('div')
    .style('position', 'absolute')
    .style('z-index', '10')
    .style('visibility', 'hidden')
    .text('a simple tooltip');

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

  // d3 7 passes the event first and the datum second.
  node.on('mouseover', (_event: MouseEvent, d: Billionaire) => {
    display(d);
  });
}

function show(payload: unknown): void {
  const data = parseBillionaires(payload);
  display(data[0]!);
  bubbleChart(data);
}

$(() => {
  if (dataSource(window.location.search) === 'mock') {
    $('#source-notice')
      .text('Showing sample data with made-up people (?source=mock).')
      .removeClass('d-none');
    $.getJSON(MOCK_URL).done(show);
    return;
  }

  // jQuery 4 no longer turns a JSON request with "callback=?" into JSONP,
  // so JSONP is asked for explicitly. Otherwise this is the original request.
  $.ajax({ url: API_URL, dataType: 'jsonp' }).done(show);
});
