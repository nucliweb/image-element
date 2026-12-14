const IMAGE_FORMATS = { jxl: 'JPEG XL', avif: 'AVIF', webp: 'WebP', jpg: 'JPEG' };

const fileName = (url) => new URL(url, document.baseURI).pathname.split('/').pop();
const formatOf = (url) => IMAGE_FORMATS[fileName(url).split('.').pop()];
const kilobytes = (bytes) => `${(bytes / 1024).toFixed(1)} kB`;
const fromCache = (entry) => entry.transferSize === 0 && entry.encodedBodySize > 0;

// One entry per image URL that this document requested, from the Resource Timing API.
function imageRequests() {
  const byUrl = new Map();
  for (const entry of performance.getEntriesByType('resource')) {
    if (formatOf(entry.name)) byUrl.set(entry.name, entry);
  }
  return [...byUrl.values()];
}

function preloadMarkup(link) {
  const attributes = [...link.attributes].map(({ name, value }) => `  ${name}="${value}"`);
  return `<link\n${attributes.join('\n')}>`;
}

function verdictOf({ preloadFormat, loadedFormat, requests, unused, hasType }) {
  const preloadRequested = requests.some((entry) => formatOf(entry.name) === preloadFormat);

  if (unused.length > 0) {
    const unusedSize = kilobytes(unused.reduce((total, entry) => total + entry.encodedBodySize, 0));
    return {
      status: 'wasted',
      title: 'Preload wasted',
      text: `The browser preloads ${preloadFormat}, but the <picture> tag loads ${loadedFormat}. ${requests.length} image requests, ${unusedSize} not used.`,
    };
  }
  if (preloadRequested) {
    return {
      status: 'used',
      title: 'Preload used',
      text: `The <picture> tag loads the preloaded ${preloadFormat} image. 1 image request.`,
    };
  }
  return {
    status: 'skipped',
    title: 'Preload skipped',
    text: hasType
      ? `The browser doesn't support ${preloadFormat}, so the type attribute makes it skip the preload. 1 image request, without the early start of the preload.`
      : 'The browser skips the preload. 1 image request, without the early start of the preload.',
  };
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function requestsTable(requests, loadedUrl) {
  const table = element('table');
  const head = table.createTHead().insertRow();
  for (const label of ['Image', 'Size', 'Requested by', 'Result']) {
    head.append(element('th', label));
  }
  const body = table.createTBody();
  for (const entry of requests) {
    const row = body.insertRow();
    const used = entry.name === loadedUrl;
    const size = kilobytes(entry.encodedBodySize);
    row.className = used ? 'is-used' : 'is-unused';
    row.append(
      element('td', fileName(entry.name)),
      element('td', fromCache(entry) ? `${size} (from cache)` : size),
      element('td', `<${entry.initiatorType}>`),
      element('td', used ? 'Shown in the page' : 'Not used'),
    );
  }
  return table;
}

function report() {
  const link = document.querySelector('link[rel="preload"]');
  const image = document.querySelector('picture img');
  const requests = imageRequests();
  const unused = requests.filter((entry) => entry.name !== image.currentSrc);

  const verdict = verdictOf({
    preloadFormat: formatOf(link.href),
    loadedFormat: formatOf(image.currentSrc),
    requests,
    unused,
    hasType: link.hasAttribute('type'),
  });

  const result = document.querySelector('#report');
  result.className = `report report--${verdict.status}`;
  result.dataset.status = verdict.status;
  result.replaceChildren(
    element('p', verdict.title, 'report__title'),
    element('p', verdict.text),
    requestsTable(requests, image.currentSrc),
  );
}

document.querySelector('#preload-code').textContent = preloadMarkup(
  document.querySelector('link[rel="preload"]'),
);

// The entries of the Resource Timing API are complete after the load event.
window.addEventListener('load', () => setTimeout(report, 300));
