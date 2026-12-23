const { createHash } = require('node:crypto');

const PisteDefaultPath = '/cassation/judilibre/v1.0';

const RelevantQueryParameters = [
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
          return RelevantQueryParameters.includes(key);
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
    const forwarded = req.get('forwarded');
    if (forwarded && /piste/.test(forwarded)) {
      const forwardedData = Object.fromEntries(
        forwarded.split(';').map((value) => {
          const keyValue = value.split('=');
          return [keyValue[0].trim(), keyValue[1].trim()];
        }),
      );
      return `${forwardedData['host']}${PisteDefaultPath}`;
    } else {
      const originalUrl = new URL(`https://${req.hostname}${req.originalUrl}`);
      if (originalUrl.hostname.includes('localhost')) {
        return '';
      }
      const pathname = originalUrl.pathname.split('/');
      pathname.pop();
      return `${originalUrl.hostname}${pathname.join('/')}`;
    }
  } catch (_ignore) {}
  return '';
};
