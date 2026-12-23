const { createHash } = require('node:crypto');

const relevantQueryParameters = [
  'id',
  'fileId',
  'showContested',
  'showForward',
  'query',
  'operator',
  'resolve_references',
  'type',
  'theme',
  'chamber',
  'formation',
  'jurisdiction',
  'location',
  'publication',
  'solution',
  'date_start',
  'date_end',
  'date_type',
  'order',
  'batch_size',
  'abridged',
  'withFileOfType',
  'legacy',
  'particularInterest',
  'source',
  'field',
  'sort',
  'page_size',
  'date',
];

function hashPreference(preference) {
  const hash = createHash('sha256');
  hash.update(preference);
  return hash.digest('hex');
}

function computeRequestFootprint(req) {
  return JSON.stringify(
    Object.fromEntries(
      Object.keys(req.query)
        .filter((key) => {
          return relevantQueryParameters.includes(key);
        })
        .sort()
        .map((key) => {
          return [key, req.query[key]];
        }),
    ),
  );
}

module.exports.getPreference = function (req) {
  try {
    return hashPreference(computeRequestFootprint(req));
  } catch (_ignore) {}
  return 'preventbouncingresults'; // Legacy
};

module.exports.getHost = function (req) {
  try {
    const originalUrl = new URL(`https://${req.hostname}${req.originalUrl}`);
    if (originalUrl.hostname.includes('localhost')) {
      return '';
    }
    const pathname = originalUrl.pathname.split('/');
    pathname.pop();
    return `${originalUrl.hostname}${pathname.join('/')}`;
  } catch (_ignore) {}
  return '';
};
